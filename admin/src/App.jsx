import { Show, SignInButton, UserButton } from "@clerk/react";

function App() {
  return (
    <div>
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
