# Employee shift scheduling
Create a sample employee and shift, then inspect how the Rails API links the two through a shift assignment. See the [frontend test project](vardiya-frontend-tests) for browser checks.

## Local development
Use Ruby, Bundler, Node.js and npm. Configure a development database in the Rails directory and start the API.

```sh
cd "Vardiya Backend"
bundle install
bundle exec rails db:prepare
bundle exec rails server
```

In a separate terminal from the repository root, start the TypeScript client.

```sh
cd vardiya-frontend
npm install
npm run dev
```

Check the frontend API URL against the Rails port and allow the local client origin in development. Inspect `bundle exec rails routes` in the backend directory for the available endpoints.
