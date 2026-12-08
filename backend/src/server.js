// Starts the Campus Placement backend HTTP server.
// The listening port comes from the .env configuration.
// Route handling and middleware are configured in app.js.
import app from "./app.js";

const port = process.env.PORT || 5000;

app.listen(port, () => {
    console.log(`Backend server is running on port ${port}`);
});