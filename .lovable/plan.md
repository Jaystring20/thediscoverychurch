

## Make Communities More Engaging + Feed Integration

### 1. Increase max_members default to WhatsApp group limit

WhatsApp groups support up to **1,024 members**. The current default is 12. Changes:

- **Database migration**: `ALTER TABLE missional_communities ALTER COLUMN max_members SET DEFAULT 1024;` and update existing rows with `UPDATE missional_communities SET max_members = 1024 WHERE max_members = 12;`
- **`CommunitiesManagement.tsx`**: Change `emptyForm.max_members` from `12` to `1024`
- **`Communities.tsx`**: Update the fallback `community.max_members || 12` to `|| 1024`

### 2. Link posts to communities (Feed ↔ Community integration)

Currently, posts have a `branch_id` but no `community_id`. To tie the feed into communities:

- **Database migration**: Add `community_id` column to the `posts` table (nullable UUID, references `missional_communities`).
- **Feed page — post creation**: When a user creates a post, let them optionally select one of their joined communities. The selected community name appears as a badge on the post.
- **Feed page — "Community" tab**: When the "Community" tab is active, show posts filtered to communities the user has joined (using `community_members`).
- **Communities page**: Add a "View Posts" or activity count on each community card. Clicking it navigates to `/feed?community={id}` (filtered view).

### 3. Community activity preview on community cards

Show recent post count or latest post snippet on each community card in the expanded section, giving a sense of life/activity. This uses a simple count query joining `posts` on `community_id`.

### 4. Post type selector on create post

Currently the `post_type` column exists (`general`, `testimony`, `prayer`, `announcement`) but there's no UI to select it when creating a post. Add a small type selector (chips/badges) above the post textarea so users can tag their posts, making the feed more engaging and filterable.

---

### Technical summary

| Change | File(s) |
|---|---|
| DB: increase `max_members` default to 1024, update existing rows | Migration SQL |
| DB: add `community_id` to `posts` table | Migration SQL |
| Update empty form default | `CommunitiesManagement.tsx` |
| Update fallback display | `Communities.tsx` |
| Post creation: community selector + post type chips | `Feed.tsx` |
| Community tab: filter by user's communities | `Feed.tsx` |
| Community cards: show post count / link to feed | `Communities.tsx` |

