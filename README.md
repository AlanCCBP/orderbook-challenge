## Orderbook Challenge

Real-time cryptocurrency order book implemented with React (NextJS) and WebSockets.

## Tech-Stack

- React 19
- NextJS 16
- TypeScript
- WebSocket API (Binance)
- Docker

### What I would improve with more time

- Fetch available symbols dynamically
- Add unit testing for the order book engine and key UI components.
- Improve the layout and make the UI fully responsive (mobile-first).
- Support multiple symbols running simultaneously.

### AI-Use

- Used only ChatGPT _as guidance_, not for copy & pasting code. Asked for advice about how could be the best way to implement this solution before starting to write code, and used it as a walkthrough, to optimize the available time.
- I've also asked for some UI styling advices to make it look cleaner.

## Running the App

```bash
docker build -t orderbook-challenge .
docker run -p 3000:3000 orderbook-challenge
```

Then open: http://localhost:3000

### Notes

If the WebSocket detects a sequence gap, the engine stops and requires restart. This behavior is intentional to avoid presenting potentially inconsistent order book data.
