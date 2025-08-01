const API_BASE = "https://pokeapi.co/api/v2";
const [listContainer, detailContainer, loader, searchForm, searchInput, navigationButtons, backToListBtn] = 
  ['pokemon-list', 'pokemon-detail', 'loader', 'search-form', 'search-input', 'navigation-buttons', 'back-to-list']
  .map(id => document.getElementById(id));

let currentView = 'list';

const toggleLoader = show => loader.classList.toggle("hidden", !show);

const switchView = isDetail => {
  currentView = isDetail ? 'detail' : 'list';
  listContainer.classList.toggle("hidden", isDetail);
  detailContainer.classList.toggle("hidden", !isDetail);
  navigationButtons.classList.toggle("hidden", !isDetail);
  if (!isDetail) searchInput.value = '';
};

async function fetchPokemonList(url = `${API_BASE}/pokemon?limit=50`) {
  toggleLoader(true);
  try {
    const res = await fetch(url);
    const data = await res.json();
    const pokemonData = await Promise.all(data.results.map(p => fetch(p.url).then(res => res.json())));
    renderPokemonList(pokemonData);
  } catch (error) {
    alert("Error al obtener los Pokémon");
  } finally {
    toggleLoader(false);
  }
}

const renderPokemonList = pokemons => {
  listContainer.innerHTML = "";
  switchView(false);
  pokemons.forEach(pokemon => {
    const card = document.createElement("div");
    card.classList.add("pokemon-card");
    card.innerHTML = `
      <img src="${pokemon.sprites.front_default}" alt="${pokemon.name}" />
      <h3>${pokemon.name.toUpperCase()}</h3>
      <p class="pokemon-id">#${pokemon.id.toString().padStart(3, '0')}</p>
    `;
    card.addEventListener("click", () => fetchPokemonDetail(pokemon.name));
    listContainer.appendChild(card);
  });
};

async function fetchPokemonDetail(pokemonName) {
  toggleLoader(true);
  try {
    const res = await fetch(`${API_BASE}/pokemon/${pokemonName.toLowerCase()}`);
    if (!res.ok) throw new Error("No encontrado");
    const pokemon = await res.json();
    displayPokemonDetail(pokemon);
    switchView(true);
  } catch (error) {
    alert(`Pokémon "${pokemonName}" no encontrado. Intenta con otro nombre.`);
  } finally {
    toggleLoader(false);
  }
}

const getStatName = statName => ({
  'hp': 'HP', 'attack': 'Ataque', 'defense': 'Defensa',
  'special-attack': 'At. Especial', 'special-defense': 'Def. Especial', 'speed': 'Velocidad'
}[statName] || statName);

const displayPokemonDetail = pokemon => {
  if (!detailContainer) return;
  detailContainer.innerHTML = `
    <h2>${pokemon.name.toUpperCase()}</h2>
    <div class="pokemon-info">
      <div class="pokemon-image">
        <img src="${pokemon.sprites.other["official-artwork"].front_default}" alt="${pokemon.name}" />
      </div>
      <div class="pokemon-stats">
        <div class="basic-info">
          <p><strong>ID:</strong> #${pokemon.id.toString().padStart(3, '0')}</p>
          <p><strong>Altura:</strong> ${pokemon.height / 10} m</p>
          <p><strong>Peso:</strong> ${pokemon.weight / 10} kg</p>
          <p><strong>Tipo:</strong> 
            <span class="types">
              ${pokemon.types.map(t => `<span class="type type-${t.type.name}">${t.type.name}</span>`).join(" ")}
            </span>
          </p>
        </div>
        <div class="abilities-section">
          <h3>Habilidades</h3>
          <div class="abilities">
            ${pokemon.abilities.map(a => `<span class="ability ${a.is_hidden ? 'hidden-ability' : ''}">${a.ability.name}</span>`).join("")}
          </div>
        </div>
        <div class="stats-section">
          <h3>Estadísticas Base</h3>
          <div class="stats-grid">
            ${pokemon.stats.map(stat => `
              <div class="stat-item">
                <span class="stat-name">${getStatName(stat.stat.name)}</span>
                <div class="stat-bar">
                  <div class="stat-fill" style="width: ${(stat.base_stat / 255) * 100}%"></div>
                  <span class="stat-value">${stat.base_stat}</span>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    </div>
  `;
};

searchForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const query = searchInput.value.trim().toLowerCase();

  if (!query) {
    switchView(false);
    fetchPokemonList();
    return;
  }

  toggleLoader(true);
  try {
    const res = await fetch(`${API_BASE}/pokemon/${query}`);
    if (!res.ok) throw new Error("No encontrado");
    const pokemon = await res.json();
    
    currentView === 'detail' ? displayPokemonDetail(pokemon) : renderPokemonList([pokemon]);
  } catch {
    alert("Pokémon no encontrado. Intenta con otro nombre o tipo.");
  } finally {
    toggleLoader(false);
  }
});

backToListBtn?.addEventListener("click", () => {
  switchView(false);
  fetchPokemonList();
});

document.addEventListener('DOMContentLoaded', () => fetchPokemonList());
