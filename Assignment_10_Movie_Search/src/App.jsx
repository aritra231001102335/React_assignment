import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;
const BASE = import.meta.env.VITE_OMDB_API_URL || "https://www.omdbapi.com/";

export default function App() {
  const [query, setQuery] = useState("Batman");
  const [debouncedQuery, setDebouncedQuery] = useState("Batman");
  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [favorites, setFavorites] = useState(() => JSON.parse(localStorage.getItem("assignment10-favorites")) || []);
  const [showFavorites, setShowFavorites] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 450);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (!debouncedQuery) return setMovies([]);
    async function search() {
      if (!API_KEY) {
        setMovies([]);
        setTotal(0);
        setError("Set VITE_OMDB_API_KEY in your .env file to search movies.");
        return;
      }
      try {
        setLoading(true);
        setError("");
        const { data } = await axios.get(BASE, { params: { apikey: API_KEY, s: debouncedQuery, page } });
        if (data.Response === "True") {
          setMovies(data.Search);
          setTotal(Number(data.totalResults));
        } else {
          setMovies([]);
          setTotal(0);
          setError(data.Error || "No movies found.");
        }
      } catch {
        setError("Could not reach OMDb. Check your internet connection.");
      } finally {
        setLoading(false);
      }
    }
    search();
  }, [debouncedQuery, page]);

  useEffect(() => localStorage.setItem("assignment10-favorites", JSON.stringify(favorites)), [favorites]);

  async function openDetails(id) {
    if (!API_KEY) {
      setError("Set VITE_OMDB_API_KEY in your .env file to load movie details.");
      return;
    }
    try {
      setError("");
      setLoading(true);
      const { data } = await axios.get(BASE, { params: { apikey: API_KEY, i: id, plot: "full" } });
      setSelected(data.Response === "True" ? data : null);
    } catch {
      setError("Could not load movie details.");
    } finally {
      setLoading(false);
    }
  }

  function toggleFavorite(movie) {
    setFavorites((items) => items.some((item) => item.imdbID === movie.imdbID)
      ? items.filter((item) => item.imdbID !== movie.imdbID)
      : [movie, ...items]);
  }

  function submitSearch(event) {
    event.preventDefault();
    setPage(1);
    setDebouncedQuery(query.trim());
  }

  const pageCount = Math.ceil(total / 10);
  const list = showFavorites ? favorites : movies;

  return (
    <main className="movie-app">
      <nav className="movie-nav"><button className="movie-brand" onClick={() => { setSelected(null); setShowFavorites(false); }}><span>▶</span>CINEMA</button><div><button className={!showFavorites ? "nav-active" : ""} onClick={() => { setShowFavorites(false); setSelected(null); }}>Discover</button><button className={showFavorites ? "nav-active" : ""} onClick={() => { setShowFavorites(true); setSelected(null); }}>Favorites <b>{favorites.length}</b></button></div></nav>
      {selected ? (
        <section className="movie-detail">
          <button className="detail-back" onClick={() => setSelected(null)}>← Back to results</button>
          <div className="detail-grid">
            <img src={selected.Poster !== "N/A" ? selected.Poster : "https://placehold.co/500x750/171a24/e9c46a?text=No+Poster"} alt={selected.Title}/>
            <div className="detail-copy">
              <p className="detail-type">{selected.Type} • {selected.Year}</p>
              <h1>{selected.Title}</h1>
              <div className="detail-stats"><strong>{selected.imdbRating}</strong><span>IMDb rating</span><strong>{selected.Runtime}</strong><span>Runtime</span></div>
              <p className="genres">{selected.Genre}</p>
              <p className="plot">{selected.Plot}</p>
              <dl><div><dt>Director</dt><dd>{selected.Director}</dd></div><div><dt>Cast</dt><dd>{selected.Actors}</dd></div><div><dt>Released</dt><dd>{selected.Released}</dd></div></dl>
              <button className="favorite-button" onClick={() => toggleFavorite(selected)}>{favorites.some((item) => item.imdbID === selected.imdbID) ? "♥ Remove from favorites" : "♡ Add to favorites"}</button>
            </div>
          </div>
        </section>
      ) : (
        <>
          <header className="movie-hero"><p>EXPLORE THE BIG SCREEN</p><h1>Find your next <em>favorite.</em></h1><form onSubmit={submitSearch}><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search movies, series..."/><button type="submit">Search</button></form></header>
          <section className="movie-results">
            <div className="result-heading"><div><p>{showFavorites ? "YOUR COLLECTION" : "SEARCH RESULTS"}</p><h2>{showFavorites ? "Favorite movies" : debouncedQuery}</h2></div>{!showFavorites && total > 0 && <span>{total} titles</span>}</div>
            {loading && <div className="movie-loading">Loading movies...</div>}
            {error && !loading && <div className="movie-error">{error}</div>}
            {!loading && list.length > 0 && <div className="movie-grid">{list.map((movie) => <article className="movie-card" key={movie.imdbID}>
              <button className="poster-button" onClick={() => openDetails(movie.imdbID)}><img src={movie.Poster !== "N/A" ? movie.Poster : "https://placehold.co/300x450/171a24/e9c46a?text=No+Poster"} alt={`${movie.Title} poster`}/></button>
              <button className={`heart ${favorites.some((item) => item.imdbID === movie.imdbID) ? "active" : ""}`} aria-label="Toggle favorite" onClick={() => toggleFavorite(movie)}>♥</button>
              <div className="movie-card-copy"><p>{movie.Type} • {movie.Year}</p><button onClick={() => openDetails(movie.imdbID)}><h3>{movie.Title}</h3></button></div>
            </article>)}</div>}
            {!showFavorites && !loading && pageCount > 1 && <div className="pagination"><button disabled={page === 1} onClick={() => setPage((value) => value - 1)}>← Previous</button><span>Page {page} of {pageCount}</span><button disabled={page >= pageCount} onClick={() => setPage((value) => value + 1)}>Next →</button></div>}
          </section>
        </>
      )}
    </main>
  );
}
