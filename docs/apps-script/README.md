# Website forms from your own Gmail

`Code.gs` is a small Google Apps Script. When someone places an order, applies to be a dealer or
sends a message on acharyafoods.com.np, it:

1. emails it to you, from and to the Gmail account that owns the script. Press Reply to answer the customer;
2. sends the customer a designed confirmation email from that same Gmail;
3. adds a row to the Google Sheet **"Acharya Foods – website"**, which has tabs for Orders, Dealers and
   Messages and a Status column you can fill in (New, Confirmed, Paid, Sent…).

It is free and runs in your own Google account. A free Gmail account can send about 100 emails a day,
and each form uses one or two. If Google cannot be reached, the website falls back to FormSubmit, so
nothing is lost.

## Switch it on (about 10 minutes, once)

1. Sign in to Google as **acharyafoodsudhog@gmail.com**, then open <https://script.google.com> and
   press **New project**.
2. Delete what is in the editor, paste everything from `Code.gs`, and press **Save** (the disk icon).
   Name the project "Acharya Foods website".
3. At the top, choose the function **setup** and press **Run**. Google asks for permission:
   **Review permissions** → choose the account. If you see "Google hasn't verified this app", press
   **Advanced** → **Go to Acharya Foods website (unsafe)**. It says "unsafe" only because you wrote the
   app yourself. Then press **Allow**. The log shows the address of the new Google Sheet.
4. Press **Deploy** → **New deployment** → the gear icon → **Web app**. Set:
   - Description: `website forms`
   - Execute as: **Me**
   - Who has access: **Anyone**

   Press **Deploy** and copy the **Web app URL** (it starts with `https://script.google.com/macros/s/`).
5. Put that address in `GMAIL_SCRIPT` in `site/src/lib/api.ts` (or `forms.gmailScript` in
   `site/content/site.json`) and publish the website.

## Changing the script later

Edit it in the editor, then **Deploy** → **Manage deployments** → the pencil icon → Version: **New version**
→ **Deploy**. The address stays the same, so the website does not need to change.

## Safety built into the script

Anyone on the internet can post to the web app address, not only the website, so the script:

- stores text that starts like a formula (`=`, `+`, `-`, `@`) as plain text, so nothing typed into a
  form can run inside the sheet and send its contents elsewhere;
- cuts every answer to a sensible length and removes web addresses from the name, business and
  location, which are repeated in the confirmation email;
- adds up the order total itself instead of trusting the number the browser sent. The prices still
  come from the browser: compare them with your price list when you confirm the order by phone;
- refuses more than 30 forms in ten minutes.

`npm test` in `site/` checks the first and third point.
