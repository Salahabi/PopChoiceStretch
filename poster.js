
import createPlaceholderImage from './placeholder.js';

const cleanMovieTitle = (title) => {
  let cleaned = title;
  
  // Remove everything after and including " - " (dash separator)
  cleaned = cleaned.split(' - ')[0];
  
  // Remove everything after and including "- " (dash separator without space before)
  cleaned = cleaned.split('- ')[0];
  
  // Remove years in parentheses like (2022), (1994), etc.
  cleaned = cleaned.replace(/\s*\(\d{4}\)\s*/g, '');
  
  // Remove time duration patterns like "(2 hr 10 min)", "(130 min)", etc.
  cleaned = cleaned.replace(/\s*\(\d+\s*(hr|hours?|min|minutes?|h|m).*?\)\s*/gi, '');
  
  // Remove any remaining parentheses with content
  cleaned = cleaned.replace(/\s*\([^)]*\)\s*/g, '');
  
  // Remove extra whitespace and trim
  cleaned = cleaned.replace(/\s+/g, ' ').trim();
  
  return cleaned;
};


// Add this function to fetch movie poster from TMDb API
const fetchMoviePoster = async (movieTitle, setIsLoadingPoster, setPosterUrl) => {
  setIsLoadingPoster(true);
  try {
    // Clean the movie title - remove year and extra formatting
    const cleanTitle = cleanMovieTitle(movieTitle);
    console.log('Original title:', movieTitle);
    console.log('Cleaned title:', cleanTitle);

    const apiKey = import.meta.env.VITE_TMDB_API_KEY; // Add your TMDb API key to your .env file
    if (!apiKey) {
      console.error('TMDb API key not found. Please add VITE_TMDB_API_KEY to your .env file');
      setPosterUrl(createPlaceholderImage('API Key Missing'));
      return;
    }
    
    const searchUrl = `https://api.themoviedb.org/3/search/movie?api_key=${apiKey}&query=${encodeURIComponent(cleanTitle)}`;
    
    console.log('Searching for movie:', cleanTitle);
    const response = await fetch(searchUrl);
    
    if (!response.ok) {
      throw new Error(`TMDb API error: ${response.status} ${response.statusText}`);
    }
    
    const data = await response.json();
    console.log('TMDb search results:', data);
    
    if (data.results && data.results.length > 0) {
      const movie = data.results[0]; // Get the first (most relevant) result
      console.log('Selected movie:', movie);
      
      if (movie.poster_path) {
        const fullPosterUrl = `https://image.tmdb.org/t/p/w500${movie.poster_path}`;
        console.log('Poster URL:', fullPosterUrl);
        setPosterUrl(fullPosterUrl);
      } else {
        // Fallback to placeholder if no poster found
        console.log('No poster available for this movie');
        setPosterUrl(createPlaceholderImage('No Poster Available'));
      }
    } else {
      // Fallback to placeholder if no movie found
      console.log('Movie not found in TMDb');
      setPosterUrl(createPlaceholderImage('Movie Not Found'));
    }
  } catch (error) {
    console.error('Error fetching movie poster:', error);
    // Fallback to placeholder on error
    setPosterUrl(createPlaceholderImage('Poster Unavailable'));
  } finally {
    setIsLoadingPoster(false);
  }
};
export default fetchMoviePoster;