export type ValueOf<TObj> = TObj[keyof TObj];

export type DateRange = { from: Date | undefined; to: Date | undefined };
