import { Button } from "./ui/button";

const LogoutButton = () => {
  return (
    <form action="/auth/logout" method="post">
      <Button variant="outline" className="border-white/60 bg-transparent" type="submit">
        Log Out
      </Button>
    </form>
  );
};

export default LogoutButton;
