import { z } from "zod";

export const dateOnly = z.iso.date();
