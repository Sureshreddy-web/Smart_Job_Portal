import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";
import AccountDetails from "@/pages/AccountDetails";
import TransactionHistory from "@/pages/TransactionHistory";

function Routes() {
  return (
    <Switch>
      <Route path="/"><Redirect to="/dashboard" /></Route>
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/dashboard">
        <ProtectedRoute><Dashboard /></ProtectedRoute>
      </Route>
      <Route path="/account/:id">
        <ProtectedRoute><AccountDetails /></ProtectedRoute>
      </Route>
      <Route path="/account/:id/transactions">
        <ProtectedRoute><TransactionHistory /></ProtectedRoute>
      </Route>
      <Route><Redirect to="/dashboard" /></Route>
    </Switch>
  );
}

function App() {
  return (
    <AuthProvider>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <Navbar />
        <Routes />
      </WouterRouter>
    </AuthProvider>
  );
}

export default App;
