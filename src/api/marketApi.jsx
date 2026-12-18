
export default async function MarketApi() {
 
    const response = await fetch(
      "https://raw.githubusercontent.com/iran-market/iran-market.github.io/main/data/latest-toman.json",
    );
    const data = await response.json();
    return data
  
}
