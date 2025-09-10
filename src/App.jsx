import React, { useState, useEffect } from "react";
import { FaWeightHanging, FaRulerVertical, FaFistRaised } from "react-icons/fa";

const API_GRAPHQL = "https://beta.pokeapi.co/graphql/v1beta";

function App() {
  const [pokemons, setPokemons] = useState([]);
  const [selected, setSelected] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [search, setSearch] = useState("");
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showFavorites, setShowFavorites] = useState(false);
  const [selectedType, setSelectedType] = useState("");

  const TYPE_COLORS = {
    grass: "#78C850",
    poison: "#A040A0",
    fire: "#F08030",
    water: "#6890F0",
    bug: "#A8B820",
    flying: "#A890F0",
    electric: "#F8D030",
    normal: "#A8A878",
    psychic: "#ED5372",
    ghost: "#6F35A6",
    ground: "#E0C068",
    rock: "#B8A038",
    ice: "#98D8D8",
    dragon: "#7038F8",
    dark: "#705848",
    steel: "#B8B8D0",
    fairy: "#F0B6BC",
    fighting: "#C03028",
  };

  async function fetchPokemons(offset, search, selectedType) {

    let where = {};
    if (search) {
      where.name = { _ilike: `%${search}%` };
    }
    if (selectedType) {
      where.pokemon_v2_pokemontypes = {
        pokemon_v2_type: { name: { _eq: selectedType } },
      };
    }

    const query = `
      query ($limit: Int!, $offset: Int!, $where: pokemon_v2_pokemon_bool_exp) {
        pokemon_v2_pokemon(
          limit: $limit, 
          offset: $offset, 
          order_by: { name: asc }, 
          where: $where
        ) {
          id
          name
          height
          weight
          pokemon_v2_pokemontypes {
            pokemon_v2_type {
              name
            }
          }
          pokemon_v2_pokemonsprites {
            sprites
          }
          pokemon_v2_pokemonmoves(limit: 5) {
            pokemon_v2_move {
              name
            }
          }
        }
      }
    `;

    const res = await fetch(API_GRAPHQL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query,
        variables: { limit: 50, offset, where },
      }),
    });

    const { data } = await res.json();

    return data.pokemon_v2_pokemon.map((p) => {
      let sprite = null;
      const spriteData = p.pokemon_v2_pokemonsprites[0]?.sprites;
      if (spriteData) {
        try {
          sprite = spriteData.other["official-artwork"].front_default;
        } catch (e) {
          console.error("Error parsing sprite JSON", e);
        }
      }

      return {
        id: p.id,
        name: p.name,
        img: sprite,
        types: p.pokemon_v2_pokemontypes.map((t) => t.pokemon_v2_type.name),
        weight: p.weight,
        height: p.height,
        moves: p.pokemon_v2_pokemonmoves.map((m) => m.pokemon_v2_move.name),
      };
    });
  }

  useEffect(() => {
    async function load() {
      setLoading(true);
      const data = await fetchPokemons(offset, search, selectedType);
      setPokemons(data);
      setLoading(false);
    }
    load();
  }, [offset, search, selectedType]);

  const toggleFavorite = (name) => {
    setFavorites((favs) =>
      favs.includes(name) ? favs.filter((f) => f !== name) : [...favs, name]
    );
  };

  const filteredPokemons = pokemons.filter((p) =>
    showFavorites ? favorites.includes(p.name) : true
  );

  return (
    <div>
      <header>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <circle cx="12" cy="12" r="3" />
            <line x1="2" y1="12" x2="22" y2="12" />
          </svg>
          <h1 style={{ margin: 0 }}>Pokédex</h1>
        </div>

        <input
          type="text"
          placeholder="Buscar Pokémon..."
          value={search}
          onChange={(e) => {
            setOffset(0);
            setSearch(e.target.value);
          }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <button
            onClick={() => setShowFavorites((prev) => !prev)}
          >
            {showFavorites ? "Ver todos" : "⭐ Favoritos"}
          </button>

          <select
            value={selectedType}
            onChange={(e) => {
              setOffset(0);
              setSelectedType(e.target.value);
            }}
          >
            <option value="">Todos</option>
            {Object.keys(TYPE_COLORS).map((t) => (
              <option key={t} value={t}>
                {capitalize(t)}
              </option>
            ))}
          </select>
        </div>
      </header>


      <div className="grid" style={{ padding: "20px" }}>
        {filteredPokemons.map((p) => (
          <div key={p.id} className="card" onClick={() => setSelected(p)}>
            <span>#{String(p.id).padStart(3, "0")}</span>
            <img src={p.img} alt={p.name} />
            <h3>{capitalize(p.name)}</h3>
          </div>
        ))}
      </div>

      <div className="paginator">
        <button
          onClick={() => setOffset((prev) => Math.max(prev - 50, 0))}
          disabled={offset === 0 || loading}
        >
          Anterior
        </button>
        <span>Página {Math.floor(offset / 50) + 1}</span>
        <button
          onClick={() => setOffset((prev) => prev + 50)}
          disabled={loading}
        >
          Siguiente
        </button>
      </div>

      {selected && (
        <PokemonModal
          pokemon={selected}
          onClose={() => setSelected(null)}
          isFavorite={favorites.includes(selected.name)}
          toggleFavorite={() => toggleFavorite(selected.name)}
          typeColor={TYPE_COLORS[selected.types[0]] || "#A8A878"}
          TYPE_COLORS={TYPE_COLORS}
        />
      )}
    </div>
  );
}

function PokemonModal({
  pokemon,
  onClose,
  isFavorite,
  toggleFavorite,
  typeColor,
  TYPE_COLORS,
}) {
  const [details, setDetails] = useState(null);

  useEffect(() => {
    async function fetchDetails(id) {
      const query = `
        query ($id: Int!) {
          pokemon_v2_pokemon_by_pk(id: $id) {
            id
            name
            pokemon_v2_pokemonspecy {
              generation_id
              pokemon_v2_generation {
                name
              }
              pokemon_v2_pokemonspeciesflavortexts(
                limit: 1, 
                where: {language_id: {_eq: 9}}
              ) {
                flavor_text
              }
            }
          }
        }
      `;

      const res = await fetch(API_GRAPHQL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, variables: { id } }),
      });

      const { data } = await res.json();
      setDetails(data.pokemon_v2_pokemon_by_pk);
    }

    fetchDetails(pokemon.id);
  }, [pokemon]);

  return (
  <div className="modalOverlay" onClick={onClose}>
    <div
      className="modal"
      onClick={(e) => e.stopPropagation()}
      style={{
        "--typeColor": typeColor,
      }}
    >

      <div className="modalHeader">
        <h2>
          {capitalize(pokemon.name)}{" "}
          <small>#{String(pokemon.id).padStart(3, "0")}</small>
        </h2>
        <div style={{ display: "flex", gap: "10px" }}>
          <button onClick={toggleFavorite}>
            {isFavorite ? "Remover ❤️" : "Agregar 🤍"}
          </button>
          <button className="closeBtn" onClick={onClose}>✖</button>
        </div>
      </div>

      <img
        src={pokemon.img}
        alt={pokemon.name}
        className="pokemonImage"
      />

      <div className="cardContent">
        <div className="types">
          {pokemon.types.map((t) => (
            <span
              key={t}
              style={{
                backgroundColor: TYPE_COLORS[t] || "#A8A878",
                padding: "5px 10px",
                borderRadius: "15px",
                marginBottom: "8px",
                color: "#fff"
              }}
            >
              {t}
            </span>
          ))}
        </div>

        <div className="infoRow">
          <div className="infoItem">
          <FaWeightHanging className="infoIcon" />
            <div>
              <strong>Peso</strong>
              <p>{pokemon.weight} kg</p>
            </div>
          </div>

          <div className="infoItem">
          <FaRulerVertical className="infoIcon" />
            <div>
              <strong>Altura</strong>
              <p>{pokemon.height} m</p>
            </div>
          </div>

          <div className="infoItem">
          <FaFistRaised className="infoIcon" />
            <div>
              <strong>Moves</strong>
              <p>{pokemon.moves.join(", ")}</p>
            </div>
          </div>
        </div>

        {details && (
          <div className="extraInfo">
            <div className="extraItem">
              <h3>Generación</h3>
              <p>
                {details.pokemon_v2_pokemonspecy.pokemon_v2_generation?.name ||
                  "Desconocida"}
              </p>
            </div>
            <div className="extraItem">
              <h3>Descripción</h3>
              <p>
                {details.pokemon_v2_pokemonspecy.pokemon_v2_pokemonspeciesflavortexts[0]?.flavor_text.replace(
                  /\n|\f/g,
                  " "
                ) || "Sin descripción."}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  </div>
  );
}

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export default App;
