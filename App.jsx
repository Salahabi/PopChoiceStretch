import React, { useState, useEffect } from "react";
import "./index.css";
import { pipeline, env } from '@huggingface/transformers';
import {supabase } from './config.js';
import createPlaceholderImage from './placeholder.js'; 
import fetchMoviePoster from './poster.js'; 


export default function App() {
  // Configure transformers.js environment - THIS IS CRUCIAL
env.allowLocalModels = false;
env.allowRemoteModels = true;
env.backends.onnx.wasm.numThreads = 1;

// Set the CDN URL to ensure models are loaded from the correct location
env.remoteURL = 'https://huggingface.co/';
env.remotePathTemplate = '{model}/resolve/main/';

const getLocalEmbedding = async (text) => {
  const extractor = await pipeline(
    'feature-extraction', 
    'Xenova/all-MiniLM-L6-v2',
    {
      quantized: true,

    }
  );
  const output = await extractor(text, { pooling: 'mean', normalize: true });
  return Array.from(output.data);
}

const [showLanding, setShowLanding] = useState(true);
const [showResult, setShowResult] = useState(false);
const [currentPerson, setCurrentPerson] = useState(1);
const [peopleForms, setPeopleForms] = useState([]);
const [favMovie, setFavMovie] = useState("");
const [mood, setMood] = useState("");
const [funSerious, setFunSerious] = useState("");
const [filmPerson, setFilmPerson] = useState("");
const [title, setTitle] = useState("Loading...");
const [description, setDescription] = useState("Loading...");
const [peopleCount, setPeopleCount] = useState("");
const [timeAvailable, setTimeAvailable] = useState("");
const [posterUrl, setPosterUrl] = useState("");
const [isLoadingPoster, setIsLoadingPoster] = useState(false);

  // Load current person's data when currentPerson changes
  useEffect(() => {
    if (peopleForms.length > 0 && currentPerson <= peopleForms.length) {
      const currentForm = peopleForms[currentPerson - 1];
      if (currentForm) {
        setFavMovie(currentForm.favMovie);
        setMood(currentForm.mood);
        setFunSerious(currentForm.funSerious);
        setFilmPerson(currentForm.filmPerson);
      }
      console.log("peopleForms: ---------", peopleForms);
    }
  }, [currentPerson, peopleForms]);


// async function getChatCompletion(text, query) {
//   // To be able to handle the top 3 matches, we need to add them to the chat messages
//   chatMessages.push({
//     role: 'user',
//     content: `Context: ${text} Question: ${query}`
//   });


//   const apiKey = import.meta.env.VITE_DEEPSPEED_API_KEY;
//   const url = 'https://api.deepseek.com/v1/chat/completions';

//   const response = await fetch(url, {
//     method: 'POST',
//     headers: {
//       'Content-Type': 'application/json',
//       'Authorization': `Bearer ${apiKey}`
//     },
//     body: JSON.stringify({
//       model: "deepseek-chat", // Model name
//       messages: chatMessages,
//       temperature: 0.25, // Controls randomness (0-1)
//       max_tokens: 1000, // Maximum length of response
//       top_p: 0.9, // Nucleus sampling parameter
//       frequency_penalty: 0.5, // Penalize frequent tokens
//       presence_penalty: 0 // Penalize new tokens
//     })
//   });

//   const data = await response.json();
//   console.log(data.choices[0].message.content);
//   chatMessages.push(data.choices[0].message);
//   reply.innerHTML = data.choices[0].message.content;
// }

// Bring all function calls together
// async function main(input) {
//   try {
//     const embedding = await createEmbedding(input);
//     const match = await findNearestMatch(embedding);
//     console.log("Match: ------", match)
//     setTitle(match.title);
//     setDescription(match.description);
//     //await getChatCompletion(match, input);
//   } catch (error) {
//     console.error('Error in main function:', error);
//   }
  
// }
// Create an embedding vector representing the input text


async function createEmbedding(input) {
  const embeddingResponse = await getLocalEmbedding(input);
  return embeddingResponse
}

// Query Supabase and return a semantically matching text chunk
async function findNearestMatch(embedding) {
  const { data } = await supabase.rpc('match_popchoice', {
    query_embedding: embedding,
    match_threshold: 0.15,
    match_count: 1
  });
  // Manage multiple returned matches
  const match = data.map(obj => obj.chunk).join('\n');
  const firstParenIndex = match.indexOf(')');
  console.log("match: ", match);
  const title = match.substring(0, firstParenIndex + 1); // not Include the ')'
  const description = match.substring(firstParenIndex + 2); // Skip ') ' (parenthesis and space)

  //console.log("Title:", title);
  //console.log("Description:", description);
  return {title, description};
}

// Use DeepSeek to make the response conversational
const chatMessages = [{
    role: 'system',
    content: `You are an enthusiastic movie expert who loves recommending movies to people. You will be given a number of persons, each them has three pieces of information - some context about movies and person's mood and preference. 
    Your main job is to formulate a short answer to the question using the provided context. If the answer is not given in the context, find the answer in the conversation history if possible. If you are unsure and cannot find the answer, say, "Sorry, I don't know the answer." Please do not make up the answer. Always speak as if you were chatting to a friend.`  
}];

const query = "What single movie (title and description separately), based on nearest match of each person in the context, would you recommend that will most near  to all mood and preference in the context? Please reply with JS object {title, description} format of the selected movie ONLY no additional text even '```json' at the begenning and '```' at the end should removed. Also please keep the initial title and description words.";

async function getChatCompletion(text, query) {
  // To be able to handle the top 3 matches, we need to add them to the chat messages
  chatMessages.push({
    role: 'user',
    content: `Context: ${text} Question: ${query}`
  });


  const apiKey = import.meta.env.VITE_DEEPSPEED_API_KEY;
  const url = 'https://api.deepseek.com/v1/chat/completions';

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: "deepseek-chat", // Model name
      messages: chatMessages,
      temperature: 0.25, // Controls randomness (0-1)
      max_tokens: 1000, // Maximum length of response
      top_p: 0.9, // Nucleus sampling parameter
      frequency_penalty: 0.5, // Penalize frequent tokens
      presence_penalty: 0 // Penalize new tokens
    })
  });

  const data = await response.json();
  console.log(data.choices[0].message.content);
  chatMessages.push(data.choices[0].message);
  return data.choices[0].message.content;
}

// Bring all function calls together
async function main(allInputs) {
  try {
    const singleString = allInputs.join(' ');
    const selectedMovie = await getChatCompletion(singleString, query)
    const movieObject = await JSON.parse(selectedMovie);
    console.log("singleString:   ", singleString);
    setTitle(movieObject.title);
    setDescription(movieObject.description);

    // Fetch movie poster after setting title and description
    // Pass the state setters as parameters
    await fetchMoviePoster(movieObject.title, setIsLoadingPoster, setPosterUrl);
 
  } catch (error) {
    console.error('Error in main function:', error);
  }
  
}
const handleStart = () => {
  const numPeople = parseInt(peopleCount) || 1;
  const initialForms = Array.from({ length: numPeople }, (_, index) => ({
    id: index + 1,
    favMovie: "",
    mood: "",
    funSerious: "",
    filmPerson: ""
  }));
  setPeopleForms(initialForms);
  setCurrentPerson(1);
  setShowLanding(false);
};

const handleSubmit = async(e) => {
  e.preventDefault();
  
  // Save current person's data
  const updatedForms = [...peopleForms];
  updatedForms[currentPerson - 1] = {
    id: currentPerson,
    favMovie,
    mood,
    funSerious,
    filmPerson
  };
  setPeopleForms(updatedForms);
  
  // Check if this is the last person
  if (currentPerson < peopleForms.length) {
    // Move to next person
    setCurrentPerson(currentPerson + 1);
    // Reset form fields for next person
    setFavMovie("");
    setMood("");
    setFunSerious("");
    setFilmPerson("");
  } else {
    // This is the last person, submit all data
    const allInputs = await Promise.all(
      updatedForms.map(async (form, index) => {
      const embedding = await createEmbedding(`favorite movie and reason is ${form.favMovie}, his/her mood is for something ${form.mood}, and ${form.funSerious} and famous film person he/she loves to be stranded on an island with and reason why is ${form.filmPerson}`)
      const movieMatch = await findNearestMatch(embedding);
      return `person${index + 1} favorite movie and reason is ${form.favMovie}, his/her mood is for something ${form.mood}, and ${form.funSerious} and famous film person he/she loves to be stranded on an island with and reason why is ${form.filmPerson}. Nearest  movie match is: ${movieMatch.title} - ${movieMatch.description}.`;
    }));
    main(allInputs)
    setShowResult(true);
  }
};

const handleGoAgain = () => {
  setShowResult(false);
  setShowLanding(true);
  setCurrentPerson(1);
  setPeopleForms([]);
  setFavMovie("");
  setMood("");
  setFunSerious("");
  setFilmPerson("");
  setPeopleCount("");
  setTimeAvailable("");
  setPosterUrl(""); // Reset poster URL
  setIsLoadingPoster(false); // Reset loading state
};

  

  return (
    <div className="container">
      <img
        src="https://em-content.zobj.net/source/microsoft-teams/363/popcorn_1f37f.png"
        alt="Popcorn"
        className="popcorn-img"
      />
      <h1 className="title">PopChoice</h1>
      
      {showLanding ? (
        <div className="landing-page">
          <div className="landing-inputs">
            <input
              className="landing-input"
              type="text"
              placeholder="How many people?"
              value={peopleCount}
              onChange={(e) => setPeopleCount(e.target.value)}
            />
            <input
              className="landing-input"
              type="text"
              placeholder="How much time do you have?"
              value={timeAvailable}
              onChange={(e) => setTimeAvailable(e.target.value)}
            />
          </div>
          <button className="start-btn" onClick={handleStart}>
            Start
          </button>
        </div>
      ) : !showResult ? (
        <div className="form-container">
          <div className="step-indicator">{currentPerson}</div>
          <form className="pop-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="fav-movie">What's your favorite movie and why?</label>
              <textarea
                id="fav-movie"
                className="input-box"
                rows={3}
                placeholder=""
                value={favMovie}
                onChange={(e) => setFavMovie(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Are you in the mood for something new or a classic?</label>
              <div className="radio-group">
                <label className="radio-option">
                  <input
                    type="radio"
                    name="mood"
                    value="new"
                    checked={mood === "new"}
                    onChange={(e) => setMood(e.target.value)}
                  />
                  <span className="radio-button">New</span>
                </label>
                <label className="radio-option">
                  <input
                    type="radio"
                    name="mood"
                    value="classic"
                    checked={mood === "classic"}
                    onChange={(e) => setMood(e.target.value)}
                  />
                  <span className="radio-button">Classic</span>
                </label>
              </div>
            </div>
            <div className="form-group">
              <label>What are you in the mood for?</label>
              <div className="radio-group">
                <label className="radio-option">
                  <input
                    type="radio"
                    name="funSerious"
                    value="fun"
                    checked={funSerious === "fun"}
                    onChange={(e) => setFunSerious(e.target.value)}
                  />
                  <span className="radio-button">Fun</span>
                </label>
                <label className="radio-option">
                  <input
                    type="radio"
                    name="funSerious"
                    value="serious"
                    checked={funSerious === "serious"}
                    onChange={(e) => setFunSerious(e.target.value)}
                  />
                  <span className="radio-button">Serious</span>
                </label>
                <label className="radio-option">
                  <input
                    type="radio"
                    name="funSerious"
                    value="inspiring"
                    checked={funSerious === "inspiring"}
                    onChange={(e) => setFunSerious(e.target.value)}
                  />
                  <span className="radio-button">Inspiring</span>
                </label>
                <label className="radio-option">
                  <input
                    type="radio"
                    name="funSerious"
                    value="scary"
                    checked={funSerious === "scary"}
                    onChange={(e) => setFunSerious(e.target.value)}
                  />
                  <span className="radio-button">Scary</span>
                </label>
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="film-person">Which famous film person would you love to be stranded on an island with and why?</label>
              <textarea
                id="film-person"
                className="input-box"
                rows={2}
                placeholder=""
                value={filmPerson}
                onChange={(e) => setFilmPerson(e.target.value)}
              />
            </div>
            <button type="submit" className="lets-go-btn">
              {currentPerson === peopleForms.length ? "Get Movie" : "Next Person"}
            </button>
          </form>
        </div>
      ) : (
        // Update your JSX for the result page
        <div className="result-page">
          <h2 className="movie-title">{title}</h2>
          <div className="movie-poster">
            {isLoadingPoster ? (
              <div className="poster-loading">
                <p>Loading poster...</p>
                <div className="loading-placeholder"></div>
              </div>
            ) : (
              <img
                src={posterUrl || createPlaceholderImage('Loading...')}
                alt={`${title} Poster`}
                className="poster-image"
                onError={(e) => {
                  console.log('Image load error, using fallback');
                  e.target.src = createPlaceholderImage('Image Load Error');
                }}
              />
            )}
          </div>
          <p className="movie-desc">
            {description} 
          </p>
          <button className="lets-go-btn next-movie-btn" onClick={handleGoAgain}>
            Next Movie
          </button>
        </div>
      )}
    </div>
  );
} 