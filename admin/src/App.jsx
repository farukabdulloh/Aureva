import { Show, SignInButton, UserButton } from "@clerk/react";

function App() {
  return (
    <div>
      <h1>HOME PAGE</h1>
      <Show when="signed-out">
        <SignInButton />
      </Show>
      <Show when="signed-in">
        <UserButton />
      </Show>
    </div>
  );
}

export default App;
