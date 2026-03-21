

## Spread 7 Pastors Across 7 Teams

### Current State
All 7 teams have 13 members each. The pastors are distributed as follows:

| Pastor | Current Team |
|--------|-------------|
| Elijah Samuel | ESTHER |
| Atiku Samuel Imisioluwa | ESTHER |
| Fajinmi Adeyinka Olugbenga | JOSHUA |
| Oluwaseyi Akinbile | ISAAC |
| Oluwaseyi Jibodu | DEBORAH |
| Sam Ayo-Oyebamiji | RUTH |
| Temitope Adekanmi | NEHEMIAH |

**Problem**: ESTHER has 2 pastors, CALEB has 0.

### Action
Only **one move** needed:
- **Move Atiku Samuel Imisioluwa** from TEAM ESTHER → TEAM CALEB

```sql
UPDATE camp_activity_assignments 
SET team_id = '675d8d34-1040-4cfc-a883-80c9d1fbde6a'  -- CALEB
WHERE id = '25539f93-5b48-4070-a47a-9e8787222e00';     -- Atiku's assignment
```

### Result — One Pastor Per Team
| Team | Pastor |
|------|--------|
| CALEB | Atiku Samuel Imisioluwa |
| DEBORAH | Oluwaseyi Jibodu |
| ESTHER | Elijah Samuel |
| ISAAC | Oluwaseyi Akinbile |
| JOSHUA | Fajinmi Adeyinka Olugbenga |
| NEHEMIAH | Temitope Adekanmi |
| RUTH | Sam Ayo-Oyebamiji |

No code changes needed — single data UPDATE operation.

