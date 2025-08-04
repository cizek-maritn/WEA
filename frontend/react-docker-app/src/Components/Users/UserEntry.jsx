import { HStack, VStack } from "rsuite";
import Register from "./Register";
import LogIn from "./Login";
import { useEffect, useState } from "react";

const UserEntry = () => {
  const [reload, setReload] = useState(true);

  useEffect(() => {}, [reload]);
  return (
    <VStack alignItems="center" style={{ height: "100%", margin: "60px auto" }}>
      <HStack justifyContent="center" alignItems="center">
        <LogIn />
        <Register setReload={setReload} reload={reload} />
      </HStack>
    </VStack>
  );
};

export default UserEntry;
