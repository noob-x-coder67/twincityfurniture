# Twin City Furniture — Coming Soon

Animated temporary landing page built with React, TypeScript, and Vite.

## Run locally

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
```

Vite writes the production site to `dist/`.

## Deploy through GitHub and Vercel

1. Create a GitHub repository, for example `twincityfurniture`.
2. Upload/push all files from this folder.
3. In Vercel, choose **Add New → Project**.
4. Import the GitHub repository.
5. Vercel should detect **Vite** automatically.
6. Build command: `npm run build`
7. Output directory: `dist`
8. Deploy.

## Connect the custom domain

1. Open the Vercel project.
2. Go to **Settings → Domains**.
3. Add:
   - `twincityfurniture.pk`
   - `www.twincityfurniture.pk`
4. Open DNS management at the domain provider.
5. Add the exact DNS records shown by Vercel.
6. Set one domain as primary and redirect the other to it.

DNS propagation can take time. SSL is normally issued automatically after the DNS configuration is verified.

## Continue with the full project later

Keep using the same GitHub repository and Vercel project. Replace or extend this page with the full furniture website, then push to the production branch. Vercel will rebuild and publish it automatically.

## Change the email

Edit this line in `src/App.tsx`:

```tsx
<a href="mailto:hello@twincityfurniture.pk">
```
