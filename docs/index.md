# Dragon's Lair credit system

This application helps staff record customer store credit at each location.
A trade in adds credit; a trade out spends it. Both locations see the same balance.

This website contains the project documentation. It is not the staff application
and does not provide access to customer accounts.

## Start here

| Reader | Guide |
| --- | --- |
| Store owner, sponsor, or staff member | [Using the system and handing it over](sponsor-guide.md) |
| Developer setting up the project | [Developer guide](development/getting-started.md) |
| Person configuring staff access and the database | [Firebase setup and recovery](backend/firebase.md) |
| Repository owner publishing these pages | [GitHub Pages setup](development/documentation.md) |
| Reviewer checking supported behavior | [Requirements and open decisions](development/requirements.md) |

## Technical reference

- [Architecture and data flow](backend/README.md)
- [Code checks](development/linting.md)
- [Dependency security](development/dependency-security.md)
- [Repository overview](../README.md)

The generated site's **Files** section contains the source reference derived from
code comments. Doxygen reads TypeScript through its JavaScript parser, so some
types and React signatures are approximate. Use the source and TypeScript checks
as the authority when implementing changes.
