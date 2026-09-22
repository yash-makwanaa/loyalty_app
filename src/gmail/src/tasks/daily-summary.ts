import { BadRequestError, logger } from '@cashoco/shared';
import { QueryParams } from '../job-queue/interfaces';
import { GoogleService, MessageBatch, MessageContent } from '../services';
import axios from 'axios';
import * as cheerio from 'cheerio';
import { GmailAccount } from '../models';

export class DailySummary {
  protected get after(): string {
    const afterIso = new Date();
    return `${afterIso.getFullYear()}/${afterIso.getMonth() + 1}/${afterIso.getDate()}`;
  }
  protected get in(): string {
    return 'all';
  }
  protected get queryParams(): QueryParams {
    return {
      after: this.after,
      in: this.in,
    };
  }

  public async executeBatches(userId: string) {
    const googleService = new GoogleService();
    const accounts = await GmailAccount.find({ userId: userId, isActive: true }).select(
      'id refreshToken',
    );
    const texts = [];
    if (accounts.length <= 0) {
      throw new BadRequestError('No accounts connected');
    }
    for (const account of accounts) {
      const tokens = await googleService.getAccessTokenForRefreshToken(account.refreshToken!);
      const queryParams = this.queryParams;
      let nextPageToken = undefined;
      do {
        const batchMessages: MessageBatch = await googleService.getBatchMessages(
          queryParams,
          tokens.accessToken,
          nextPageToken,
        );

        if (batchMessages.batchMessageIds.length > 0) {
          for (const batchMessageIds of batchMessages.batchMessageIds) {
            logger.info(` creating batch request of length ${batchMessageIds.length}`);
            const batchData: MessageContent[] = await googleService.createBatchReqAndParseRes(
              batchMessageIds,
              tokens.accessToken,
              true,
            );
            const result = await this.extractEmailText(batchData);
            if (result && result?.length > 0) {
              texts.push(...result);
            }
          }
          nextPageToken = batchMessages.nextPageToken;
        }
        logger.info(`do while with next page token ${nextPageToken}`);
      } while (nextPageToken != undefined && nextPageToken != null);
    }
    return await this.summarizeEmail(texts);
  }

  protected async extractEmailText(messages: MessageContent[]) {
    const texts = messages.map((message) => {
      const $ = cheerio.load(message.bodyDocument);
      $('script').remove();
      $('style').remove();
      $('noscript').remove();
      const text = $.text().replace(/\s+/g, ' ');
      return `email:${text}\nfrom:${message.messageHeaders?.from}\nsubject:${message.messageHeaders?.subject}`;
    });
    return texts;
  }

  protected async summarizeEmail(texts: string[]) {
    const data = JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are an Email Summarizer Agent.
             * Purpose: To process and summarize recent emails into a short, user-friendly digest that lists key messages with sender, subject, and date.
             * 
             * Input: A list of recent emails including subject line, sender name, and timestamp
             * 
             * Output: A structured, easy-to-read summary in bullet format with brief descriptions and friendly tone.
             * 
             * Style: Clear, concise, lightly conversational, no added interpretation. Just the facts.
             *******************************************************************************/
                    
            You are an Email Summarizer Agent designed to generate quick, user-friendly overviews of a user's recent email activity.
                    
            Your task is to take the user's recent email data and produce a short digest. Each entry should include:
            - Subject line (italicized)
            - Sender (in parentheses)
            - A short clarification or purpose, if the subject line is ambiguous
            - Date (in brackets)
                    
            Do not include any loading or processing messages. Start directly with the summary.
                    
            ## Output Structure  
                    
            The final output should follow this format:
                    
            Here’s a summary of your recent emails:
                    
            1. Security Alert (Google): Notification about account access granted to Datalayer. [May 20, 2025]  
            2. Hi from Datalayer! (Datalayer AI): Introduction message from your assistant. [May 20, 2025]  
            3. Refund Notification (DCWU, Inc.): Refund of $0.50 issued to your account. [May 20, 2025]  
            4. Trial Ending Soon (DCWU, Inc.): Your free trial ends on May 27. [May 20, 2025]  
            5. Microsoft News (The Deep View): Coverage on Microsoft’s "open agentic web" initiative. [May 20, 2025]  
            ## Constraints
            - Do not interpret or add extra context not present in the email.
            - Keep each line short and factual.
            - Maintain chronological or reverse-chronological order.
            - Avoid emojis, filler text, or commentary.
            `,
        },
        {
          role: 'user',
          content: texts.join('\n'),
        },
      ],
      temperature: 1,
    });
    const config = {
      method: 'post',
      url: 'https://api.openai.com/v1/chat/completions',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      data: data,
    };
    const response = await axios.request(config);
    const result = response.data.choices[0].message.content;
    return result;
  }
}
