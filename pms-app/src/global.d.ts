declare namespace Tag {
    const OpaqueTagSymbol: unique symbol;

    class OpaqueTag<S extends symbol> {
        private [OpaqueTagSymbol]: S;
    }

    export type OpaqueType<T, S extends symbol> = T & OpaqueTag<S>;
}

declare global {
    type Opaque<T, S extends symbol> = Tag.OpaqueType<T, S>;
    type Nullable<T> = T | null;
}

export {};
