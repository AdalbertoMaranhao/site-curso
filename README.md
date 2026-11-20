# Materiais de aula

Site estático para encontrar materiais organizados por curso, módulo e aula. O catálogo inicia vazio para você cadastrar seus próprios cursos e materiais de aula.

Os cursos aparecem fechados inicialmente. Use o menu superior para abrir um curso ou clique no seu título; buscas e filtros abrem automaticamente os cursos com resultados. Se um curso estiver oculto por uma busca ou filtro, seu link no menu limpa esses critérios para exibi-lo.

## Publicar no GitHub Pages

1. Envie estes arquivos para a branch `main` de um repositório no GitHub.
2. No repositório, abra **Settings → Pages** e escolha **GitHub Actions** como fonte de publicação.
3. Acesse **Actions** e aguarde a execução do workflow **Publicar no GitHub Pages**. Depois, use o endereço mostrado na configuração do Pages.

O workflow também pode ser iniciado manualmente pela aba **Actions**. Cada envio para `main` publica apenas os arquivos públicos do site (`index.html`, `styles.css`, `app.js`, `data/` e `materials/`).

## Adicionar materiais

Você pode gerenciar cursos, módulos, aulas e materiais usando o editor local (se disponível na sua pasta `editor-local/`, ignorada pelo Git) ou editando os arquivos diretamente:

1. Coloque os arquivos em `materials/`, organizando-os por curso, módulo e aula. Por exemplo:

   ```text
   materials/
     nome-do-curso/
       modulo-1/
         aula-1/
           slides.pdf
           exercicio.ipynb
   ```

2. Edite `data/materials.json` para definir a estrutura em `courses` -> `modules` -> `lessons` -> `materials`:

   ```json
   {
     "courses": [
       {
         "title": "Nome do curso",
         "description": "Descrição opcional do curso",
         "modules": [
           {
             "title": "Módulo 1",
             "lessons": [
               {
                 "title": "Aula 1",
                 "description": "Descrição opcional da aula",
                 "materials": [
                   {
                     "title": "Slides da aula",
                     "type": "slides",
                     "format": "PDF",
                     "href": "./materials/nome-do-curso/modulo-1/aula-1/slides.pdf",
                     "description": "Apresentação do conteúdo"
                   }
                 ]
               }
             ]
           }
         ]
       }
     ]
   }
   ```

3. Use caminhos relativos que começam com `./materials/` para arquivos do repositório. Links externos, como vídeos, devem usar uma URL HTTP(S) completa. Tipos aceitos: `document`, `slides`, `code`, `notebook`, `link` e `video`.
4. Por segurança contra XSS no GitHub Pages, arquivos `.html`, `.js`, `.svg` e `.xml` não devem ser servidos diretamente: compacte projetos web (HTML/CSS/JS) em `.zip` antes de publicar.
5. O site agrupa e busca os materiais automaticamente. Não é necessário compilar ou instalar dependências: basta abrir `index.html` por um servidor local ou publicar pelo workflow do Pages. Não use este site para arquivos privados: o site e os materiais nele referenciados ficam acessíveis publicamente.
