# Bath crowd relay

The app can show how busy each bath house is (for example, "Quiet · 20%" on the bath's AR label). The numbers come from the Bath House Crowd Status board on Visit Kinosaki's bath page. Browsers won't let our app read another website's page directly, so this small relay reads it and hands the numbers to the app.

It runs as a free Cloudflare Worker. The free plan allows 100,000 requests a day, far more than the app needs. The relay reuses each reading for 60 seconds, so Visit Kinosaki gets roughly one request a minute however many people use the app.

Before you switch it on, check with TTI that it's OK to show Visit Kinosaki's crowd data in the app.

## Set it up (about 5 minutes)

1. Go to dash.cloudflare.com and sign up for a free account, or sign in.
2. In the left menu, open **Workers & Pages**, then click **Create**, choose **Create Worker** (the "Hello World" starter), and name it something like `kinosaki-crowd`.
3. Click **Deploy**, then **Edit code**.
4. Delete everything in the editor, paste in the whole of `worker.js` from this folder, and click **Deploy**.
5. Copy the worker's address. It looks like `https://kinosaki-crowd.your-name.workers.dev`.
6. Open it in your browser. You should see something like `{"updated":"14:05","baths":{"jizo":{"open":true,"pct":35,...`. Outside bath hours every bath shows `"open":false`.
7. In the app, open `js/data/ar-extras.js` and paste the address between the quotes on the `CROWD_URL` line:
   `const CROWD_URL = "https://kinosaki-crowd.your-name.workers.dev";`
8. Raise the CACHE number in `sw.js`, commit, and push.

## What the app expects

Any address that returns this JSON works, so TTI could also provide the data directly:

```json
{
  "updated": "14:05",
  "baths": {
    "jizo": { "open": true, "pct": 35, "n": 21, "cap": 60 },
    "yana": { "open": false, "msg": "We will be open tomorrow from 15:00" }
  }
}
```

The bath keys are `jizo`, `yana`, `ichi`, `gosho`, `manda`, `kono` and `sato`. `n` is how many people are in the bath, `cap` is how many it holds, and `pct` is how full it is.

## If it stops working

If Visit Kinosaki redesigns its page, the relay may return baths with no numbers. The patterns to update are in the `parse()` function in `worker.js`, and the notes there explain what each one looks for. If the relay fails, the app hides the crowd meters instead of showing old numbers.
