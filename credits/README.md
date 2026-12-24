Sources of data, photos and models, one file for each agent: `t48.html` holds the lines of T48, each `<li>…</li>`, with the licence and a link to the source.
`npm run build` puts them at the end of the list on the credits page (`public/credits.html`), and stops if a file holds anything else.
