

## Update Google Apps Script URL

### What changes
Update the `GOOGLE_APPS_SCRIPT_URL` secret to point to your newly deployed Apps Script:

```
https://script.google.com/macros/s/AKfycby9x9f6Ujbu2gZuqwEGb-LVKxZE4SyKgfeNsMAi4S9MLebTEb6UUjP9vRz_9Eq17GiZ/exec
```

### How
- Use the secret management tool to overwrite the existing `GOOGLE_APPS_SCRIPT_URL` value
- No code changes needed — the `auto-assign-camper` edge function already reads this secret at runtime

