import { getNavigationWithCounts } from "@/lib/navigation-data";
import { Navbar } from "./Navbar";

export async function NavbarWrapper() {
  const navigation = await getNavigationWithCounts();
  return <Navbar navigation={navigation} />;
}
