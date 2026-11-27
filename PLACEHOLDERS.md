# Before publishing

The supplied logo is already in use. Replace these remaining placeholders in the club data:

- **Partners:** four collaborator names, logo marks, and descriptions of projects completed together. Current cards are illustrative, not confirmed partnerships.
- **Media:** three Instagram Reel URLs and two YouTube embed URLs, titles, and thumbnail URLs. Use privacy-enhanced `https://www.youtube-nocookie.com/embed/VIDEO_ID` URLs for YouTube and official Instagram embed URLs for Reels. Media only loads after a click.
- **Board:** approved public board names and optional approved photos for President, Vice President, Secretary, Treasurer, Joint Secretary, and the five service/IT Directors. All current entries are explicitly placeholders. Respect student privacy and obtain appropriate consent before publishing personal information.
- **Social links:** the club’s Instagram profile and YouTube channel URLs. The footer buttons remain disabled until supplied.
- **Member login:** `/login` is a coming-soon page; no authentication is implemented.
- **Join form:** currently demonstrates a success state without saving or sending any details. Connect it to an approved membership workflow before collecting real applications.

## Content notes

- Event dates were interpreted as October–November 2026. Review these dates and the inferred event categories before publishing.
- Stats are held in one object at the top of `src/data/club.ts`; the other editable lists follow it.
- The live app uses Lovable’s supported TanStack Start + Tailwind stack, rather than Next.js. No external services or database are required for this preview.
- Dark mode follows visitors’ device preferences; the navy introduction remains unchanged.