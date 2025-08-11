
// Function to clean movie title for better search results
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
export default cleanMovieTitle;