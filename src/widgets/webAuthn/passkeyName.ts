/**
 * The name of a new passkey. A typed name is kept as it is. Left empty, the passkey is named after
 * the platform, as Core does, then numbered when another passkey already has that name:
 * "MacIntel", "MacIntel (2)", "MacIntel (3)"… The API refuses a name already taken, before the
 * browser prompt, so a second unnamed passkey could not be created otherwise.
 */
export function passkeyName(typed: string | undefined, taken: readonly string[]): string {
    if (typed !== undefined && typed !== '') return typed;
    const base = window.navigator.platform;
    const names = new Set(taken);
    let name = base;
    for (let n = 2; names.has(name); n++) name = `${base} (${n})`;
    return name;
}
