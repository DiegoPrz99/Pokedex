# Pokédex React

Una Pokédex interactiva construida con **React + Vite** y consumiendo datos de Pokémon a través de la **PokéAPI GraphQL**.  
Permite explorar Pokémon, ver sus estadísticas, tipos, peso, altura, generación y descripción, además de agregar favoritos.  

---

## Características

-  **Búsqueda** de Pokémon por nombre.  
-  **Modal de detalles** con:
  - Imagen oficial.
  - Tipos con colores dinámicos.
  - Estadísticas en barras.
  - Peso y altura con íconos.
  - Generación y descripción en columnas.  
-  **Lista de favoritos** (guardados en el estado).  
-  **Diseño responsive** (adaptado a móvil y escritorio).  
-  **Interfaz moderna** con estilos personalizados.  

---

##  Tecnologías

- [React](https://reactjs.org/) + [Vite](https://vitejs.dev/)  
- [GraphQL](https://graphql.org/) (PokéAPI GraphQL)  
- [CSS Grid / Flexbox](https://developer.mozilla.org/en-US/docs/Learn/CSS/CSS_layout)  
- [React Icons](https://react-icons.github.io/react-icons/)  

---

##  Instalación

Clona el repositorio:

```bash
git clone https://github.com/DiegoPrz99/Pokedex.git
cd pokedex-react
```

Instalar las dependencias y correr el proyecto

```bash
npm install
```

```bash
npm run dev
```


##  Estructura del Proyecto

pokedex-react/
│── public/              # Archivos estáticos (favicon, logo, etc.)
│── src/
│   ├── components/      # Componentes reutilizables
│   ├── App.jsx          # Componente principal
│   ├── main.jsx         # Punto de entrada
│   └── styles.css       # Estilos globales
│── index.html
│── package.json
│── README.md

##  Autor

Desarrollado por Diego Andres Perez Avial