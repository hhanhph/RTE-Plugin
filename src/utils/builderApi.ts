/**
 * Helper function to check if current URL contains https://builder.io/content
 * and fetch blog article data using the extracted ID
 * @returns Promise that resolves to Slate JSON array or null
 */
export async function fetchBlogArticleFromUrl(): Promise<any[] | null> {
  try {
    // Get current URL
    const currentUrl = window.location.href;
    
    // Check if URL contains https://builder.io/content
    if (!currentUrl.includes('https://builder.io/content')) {
      console.log('Current URL does not contain https://builder.io/content');
      return null;
    }
    
    // Extract ID after content/
    // URL format: https://builder.io/content/{id}...
    const contentMatch = currentUrl.match(/https:\/\/builder\.io\/content\/([^/?]+)/);
    if (!contentMatch || !contentMatch[1]) {
      console.log('Could not extract ID from URL');
      return null;
    }
    
    const contentId = contentMatch[1];
    console.log('Extracted content ID:', contentId);
    
    // Get API key from environment variable (injected by webpack DefinePlugin)
    // @ts-ignore - process.env is injected by webpack DefinePlugin at build time
    const API_KEY = process.env.BUILDER_API_KEY || null;
    
    if (!API_KEY) {
      console.error('API key not found. Please set BUILDER_API_KEY environment variable.');
      return null;
    }
    
    // Make GET request to Builder.io API
    const apiUrl = `https://cdn.builder.io/api/v3/content/blog-article?apiKey=${API_KEY}&query.id=${contentId}`;
    console.log('Fetching from:', apiUrl);
    
    const response = await fetch(apiUrl);
    
    if (!response.ok) {
      console.error('Failed to fetch blog article:', response.status, response.statusText);
      return null;
    }
    
    const data = await response.json();
    
    // Extract the Slate JSON from the response
    const slateData = data?.results?.[0]?.data?.contentWithPlugin;
    
    if (!slateData) {
      console.log('No contentWithPlugin found in response');
      return null;
    }
    
    // If it's a string, parse it; if it's already an array, use it directly
    let parsedData: any[];
    if (typeof slateData === 'string') {
      try {
        parsedData = JSON.parse(slateData);
      } catch (error) {
        console.error('Failed to parse Slate JSON string:', error);
        return null;
      }
    } else if (Array.isArray(slateData)) {
      parsedData = slateData;
    } else {
      console.error('contentWithPlugin is not a valid Slate JSON format');
      return null;
    }
    
    console.log('Fetched and parsed blog article data:', parsedData);
    return parsedData;
    
  } catch (error) {
    console.error('Error fetching blog article:', error);
    return null;
  }
}

