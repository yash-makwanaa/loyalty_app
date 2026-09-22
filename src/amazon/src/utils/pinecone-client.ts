import { logger, singleton } from '@cashoco/shared';
import { VertexAIEmbeddings } from '@langchain/google-vertexai';
import { Pinecone } from '@pinecone-database/pinecone';

@singleton
export class Embeddings {
  private embeddings: VertexAIEmbeddings;
  private pinecone: Pinecone;
  constructor() {
    this.embeddings = new VertexAIEmbeddings({ model: 'text-embedding-005' });
    this.pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY! });
  }
  public async createEmbeddings(docs: string[]) {
    logger.info('Generating embeddings for the documents');
    return await Promise.all(docs.map((doc) => this.embeddings.embedQuery(doc)));
  }

  public async bulkInsertToVectorDB(docswithEmbeddings: any) {
    logger.info('Upserting data to vectorDB');
    try {
      if (docswithEmbeddings.length > 0) {
        const index = this.pinecone.index(
          'user-behaviour',
          'https://user-behaviour-4ttpow0.svc.gcp-europe-west4-de1d.pinecone.io',
        );
        return await index.upsert(docswithEmbeddings);
      }
    } catch (error) {
      logger.error(`Error while upserting data to verterDB ${error}`);
    }
  }
}
