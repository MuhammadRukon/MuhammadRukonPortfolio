import { revalidatePath } from "next/cache";

export const revalidateHome = () => {
  try {
    revalidatePath("/");
  } catch (error) {
    // Scripts and the Payload CLI run outside Next, where there is no cache to refresh.
    if (!String(error).includes("static generation store missing")) console.error(error);
  }
};
