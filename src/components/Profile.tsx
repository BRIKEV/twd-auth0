import Avatar from "./Avatar";

interface ProfileProps {
  name?: string;
  email?: string;
  picture?: string;
}

const Profile = ({ name, email, picture }: ProfileProps) => {
  return (
    <div className="flex items-center gap-4">
      <Avatar name={name} picture={picture} />
      <div className="min-w-0">
        <p className="truncate text-lg font-medium">{name}</p>
        <p className="truncate text-muted-foreground">{email}</p>
      </div>
    </div>
  );
};

export default Profile;
