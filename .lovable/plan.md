

# Update Google Form Registration Link

## What
Replace the placeholder Google Form URL in the Camp Meeting page with the actual registration link.

## Change
In `src/pages/CampMeeting.tsx`, update the `GOOGLE_FORM_URL` constant from the placeholder to:

```
https://docs.google.com/forms/d/e/1FAIpQLSeA8ie2ROOH0XO88QtBVKG245Ocb-wWzv8bP-JRwyZNeIdsCg/viewform?usp=send_form
```

This is a single-line change in the constant declaration near the top of the file. All CTA buttons on the page already reference this constant, so they will automatically point to the correct form.

