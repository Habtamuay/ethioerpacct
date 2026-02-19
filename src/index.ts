import app from "./server";
// Add this import with your other route imports
import postingRoutes from './modules/accounting/posting/posting.routes';

// Add this line with your other route registrations (after app.use('/api/accounting/journals', journalRoutes) etc.)
app.use('/api/accounting/posting', postingRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});
