import { RecursiveCharacterTextSplitter, CharacterTextSplitter } from "langchain/text_splitter";
import movies from "./content";
// ----------------------------- Run once functions -----------------------------
  const uploadEmbeddingsRunOnce = async () => { //without split function
  const data = await Promise.all(
    movies.map(async (movie) => {
      const text = `${movie.title} (${movie.releaseYear}) ${movie.content}`;
      const embedding = await getLocalEmbedding(text);
      return {
        chunk: text,
        embedding: embedding
      }
    })
  )
  console.log(data);
   // Insert content and embedding into Supabase
  const { data: insertData, error: insertError } = await supabase
    .from('popchoice')
    .insert(data);

  if (insertError) {
    console.error('Insert failed:', insertError);
  } else {
    console.log('Insert successful:', insertData);

  }
}
async function splitMovie() {
  const response = await fetch('movies.txt');
  const text = await response.text();

   const splitter = new RecursiveCharacterTextSplitter({
    separator: '/n/n',
    chunkSize: 350,
    chunkOverlap: 10, //10%overlap
  });
  const output = await splitter.createDocuments([text]);
  console.log("output: ", output);
  return output;
}
const insertContentEmbeddingInSupabase = async () => { // With split function
  const movies = await splitMovie();
  console.log("Number of movies: ", movies.length);
  const data = await Promise.all(
    movies.map(async (obj) => {
      const embedding = await getLocalEmbedding(obj.pageContent);
      console.log('Embedding generated:', embedding, 'content: ', obj.pageContent);
      return {
        chunk: obj.pageContent,
        embedding: embedding
      }
    })
  );
  // Insert content and embedding into Supabase 
  const { data: insertData, error: insertError } = await supabase
    .from('popchoice')
    .insert(data);

  if (insertError) {
    console.error('Insert failed:', insertError);
  } else {
    console.log('Insert successful:', insertData);
  }
}
// ------------------------------------------------------------------------------
export default insertContentEmbeddingInSupabase