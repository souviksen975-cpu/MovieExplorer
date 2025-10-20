const apiUrl = "https://www.omdbapi.com/";
const apiKey = "564727fa";

const searchBtn = document.getElementById("searchBtn");
const movieInput = document.getElementById("movieInput");
const movieContainer = document.getElementById("movieContainer");
const favList = document.getElementById("favList");
const historyList = document.getElementById("history-list");
const ratingFilter = document.getElementById("ratingFilter");

let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
let history = JSON.parse(localStorage.getItem("history")) || [];

async function getMovie() {
  const movieName = movieInput.value.trim();
  if (!movieName) return;

  try {
    const res = await fetch(`${apiUrl}?s=${movieName}&apikey=${apiKey}`);
    const data = await res.json();
    if (data.Response === "False") { movieContainer.innerHTML = `<p>❌ No movies found!</p>`; return; }
    displayMovieList(data.Search);
    addToHistory(movieName);
  } catch (error) { console.error(error); movieContainer.innerHTML = `<p>⚠️ Network error.</p>`; }
}

function displayMovieList(movies) {
  movieContainer.innerHTML = movies.map(movie => `
    <div class="movie-card" onclick="getMovieDetails('${movie.imdbID}')">
      <div class="movie-poster">
        <img src="${movie.Poster !== "N/A" ? movie.Poster : "https://via.placeholder.com/150"}" alt="${movie.Title}">
      </div>
      <div class="movie-info">
        <h3>${movie.Title}</h3>
        <p>📅 ${movie.Year}</p>
      </div>
    </div>
  `).join("");
}

async function getMovieDetails(imdbID) {
  try {
    const res = await fetch(`${apiUrl}?i=${imdbID}&apikey=${apiKey}`);
    const data = await res.json();
    movieContainer.innerHTML = `
      <div class="movie-card">
        <div class="movie-poster">
          <img src="${data.Poster!=='N/A'?data.Poster:'https://via.placeholder.com/150'}" alt="${data.Title}" />
        </div>
        <div class="movie-info">
          <h2>${data.Title}</h2>
          <p>🎭 Genre: ${data.Genre}</p>
          <p>⭐ IMDb Rating: ${data.imdbRating}</p>
          <p>🎬 Director: ${data.Director}</p>
          <p>🧑‍🎤 Actors: ${data.Actors}</p>
          <p>📝 Plot: ${data.Plot}</p>
          <button class="fav-toggle" onclick="toggleFavorite('${data.Title}')">
            ${favorites.includes(data.Title) ? "💔 Remove Favorite" : "❤️ Add Favorite"}
          </button>
          <br/>
          <button class="trailer-btn" onclick="openTrailer('${data.Title}')">🎞️ Watch Trailer</button>
          <br/>
          <a href="https://www.imdb.com/title/${data.imdbID}" target="_blank">🔗 View on IMDb</a>
        </div>
      </div>
    `;
  } catch(error) { console.error(error); }
}

function toggleFavorite(title) {
  if (favorites.includes(title)) { favorites = favorites.filter(f => f!==title); } 
  else { favorites.push(title); }
  localStorage.setItem("favorites", JSON.stringify(favorites));
  displayFavorites();
}

function displayFavorites() { favList.innerHTML = favorites.map(f=>`<div class="fav-item">${f}</div>`).join(""); }

function addToHistory(movie) {
  if (!history.includes(movie)) { history.unshift(movie); if(history.length>5) history.pop(); localStorage.setItem("history",JSON.stringify(history)); }
  displayHistory();
}

function displayHistory() { 
  historyList.innerHTML = history.map(item => `<div class="history-item" onclick="movieInput.value='${item}'; getMovie();">${item}</div>`).join(""); 
}

document.getElementById("clearFav").onclick = ()=>{ favorites=[]; localStorage.removeItem("favorites"); displayFavorites(); };
document.getElementById("clearHistory").onclick = ()=>{ history=[]; localStorage.removeItem("history"); displayHistory(); };

function openTrailer(title){ window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(title+' trailer')}`,"_blank"); }

document.getElementById("randomBtn").onclick = ()=>{
  const randomMovies = ["Inception","Interstellar","Joker","The Matrix","Avengers","The Dark Knight","Titanic"];
  movieInput.value = randomMovies[Math.floor(Math.random()*randomMovies.length)];
  getMovie();
};

ratingFilter.addEventListener("change", ()=>{ if(movieInput.value) getMovie(); });

searchBtn.addEventListener("click", getMovie);
movieInput.addEventListener("keypress", e=>{ if(e.key==="Enter") getMovie(); });

const themeToggle = document.getElementById("theme-toggle");
if(localStorage.getItem("theme")==="light"){ document.body.classList.add("light-mode"); themeToggle.textContent="🌙 Dark Mode"; }
themeToggle.addEventListener("click", ()=>{
  document.body.classList.toggle("light-mode");
  const isLight = document.body.classList.contains("light-mode");
  themeToggle.textContent = isLight ? "🌙 Dark Mode":"☀️ Light Mode";
  localStorage.setItem("theme",isLight?"light":"dark");
});

displayFavorites();
displayHistory();
