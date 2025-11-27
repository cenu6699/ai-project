# Deployment Checklist

Run this checklist before pushing code or deploying to production.

## 1. Lint Check
Ensure there are no code style or quality issues.
```bash
npm run lint
```
**Pass Condition**: No errors or warnings.

## 2. Production Build
Verify that the project builds successfully for production.
```bash
npm run build
```
**Pass Condition**: Build completes with "Exit code: 0" and no errors.

## 3. Smoke Test (Local Production)
Start the production server locally to verify runtime behavior.
```bash
npm run start
```
**Verification Steps**:
1. Open [http://localhost:3000](http://localhost:3000).
2. Open the browser console (F12).
3. Upload an image.
4. Apply an effect (e.g., Invert).
5. **CRITICAL**: Check the Network tab and Console for any `404` errors related to `image.worker.ts` or `worker.js`.
   - The worker should load successfully.
   - The image should process and update on the canvas.

## 4. Vercel Configuration (If deploying to Vercel)
Ensure `vercel.json` is present and valid.
- [x] `vercel.json` exists in root.
- [x] Cache headers are configured for static assets.
