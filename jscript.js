const API_BASE = "https://pokeapi.co/api/v2";
const listContainer = document.getElementById("pokemon-list");
const detailContainer = document.getElementById("pokemon-detail");
const loader = document.getElementById("loader");
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");

function showLoader() {
  loader.classList.remove("hidden");
}

function hideLoader() {
  loader.classList.add("hidden");
}
async function fetchPokemonList(url = `${API_BASE}/pokemon?limit=50`) {
  showLoader();
  try {
    const res = await fetch(url);
    const data = await res.json();

    const pokemonData = await Promise.all(
      data.results.map(p => fetch(p.url).then(res => res.json()))
    );

    renderPokemonList(pokemonData);
  } catch (error) {
    alert("Error al obtener los Pokémon");
  } finally {
    hideLoader();
  }
}

function renderPokemonList(pokemons) {
  listContainer.innerHTML = "";
  detailContainer.classList.add("hidden");

  pokemons.forEach(pokemon => {
    const card = document.createElement("div");
    card.classList.add("pokemon-card");

    card.innerHTML = `
      <img src="${pokemon.sprites.front_default}" alt="${pokemon.name}" />
      <h3>${pokemon.name.toUpperCase()}</h3> 
    `;

    card.addEventListener("click", () => showPokemonDetails(pokemon));
    listContainer.appendChild(card);
  });
}

function showPokemonDetails(pokemon) {
  detailContainer.innerHTML = `
    <button id="close-detail" class="close-btn">X</button>
    <h2>${pokemon.name.toUpperCase()}</h2>
    <img src="${pokemon.sprites.other["official-artwork"].front_default}" alt="${pokemon.name}" />
    <p><strong>Tipo:</strong> ${pokemon.types.map(t => t.type.name).join(", ")}</p>
    <p><strong>Habilidades:</strong> ${pokemon.abilities.map(a => a.ability.name).join(", ")}</p>
    <p><strong>Estadísticas:</strong></p>
    <ul>
      ${pokemon.stats.map(stat => `<li>${stat.stat.name}: ${stat.base_stat}</li>`).join("")}
    </ul>
  `;

  detailContainer.classList.remove("hidden");

  const closeBtn = document.getElementById("close-detail");
  closeBtn.addEventListener("click", () => {
    detailContainer.classList.add("hidden");
  });
}
searchForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const query = searchInput.value.trim().toLowerCase();

  if (!query) {
    fetchPokemonList();
    return;
  }

  showLoader();
  try {
    const res = await fetch(`${API_BASE}/pokemon/${query}`);
    if (!res.ok) throw new Error("No encontrado");
    const pokemon = await res.json();
    renderPokemonList([pokemon]);
  } catch {
    alert("Pokémon no encontrado. Intenta con otro nombre o tipo.");
  } finally {
    hideLoader();
  }
});

fetchPokemonList();
