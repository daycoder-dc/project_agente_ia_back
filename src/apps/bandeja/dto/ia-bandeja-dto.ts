import { ApiSchema } from "@nestjs/swagger";

@ApiSchema({ name: "IABandejaRequest"})
export class IABandejaChat {
  role: "user" | "model";
  parts: { text: string } []
}
