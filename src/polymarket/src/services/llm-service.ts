import {
  ChatPromptTemplate,
  HumanMessagePromptTemplate,
  SystemMessagePromptTemplate,
} from '@langchain/core/prompts';
import { RunnableSequence } from '@langchain/core/runnables';
import { ChatOpenAI } from '@langchain/openai';

export async function llmCall(inputData: string, systemPrompt: string) {
  const model = new ChatOpenAI({
    model: 'gpt-4o-mini',
    temperature: 1,
  });

  const prompt = ChatPromptTemplate.fromMessages([
    SystemMessagePromptTemplate.fromTemplate(systemPrompt),
    HumanMessagePromptTemplate.fromTemplate('{input}'),
  ]);

  const chain = RunnableSequence.from([prompt, model]);

  const response = await chain.invoke({ input: inputData });
  return response.text;
}
