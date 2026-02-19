// Quick fix to test if everything works
import app from "./server";

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(` Server started on port ${PORT}`);
  console.log(` Health check: http://localhost:${PORT}/health`);
  console.log(` API Base: http://localhost:${PORT}/api`);
});
