This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `apps/mobile/src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Code Writing Style

Follow these conventions when generating or modifying code anywhere in this repo (`apps/mobile` and `apps/api`). They come from how the owner writes code in their other projects. When in doubt, read the nearest existing file and match it.

### Vertical spacing

This is the most important rule. Code must look compact and deliberate: tight inside a function, clearly separated between functions.

1. **No blank lines inside a function, method or component body.** Related statements stay together, top to bottom.
2. **Exactly one blank line between separate functions, methods, components, constant groups and class members.**
3. In a React component, the hooks/state/handlers form one tight group. Leave one blank line before `return (`.
4. In JSX, a blank line may separate large sibling regions of a screen (header, list, footer). Never between small elements.
5. Never leave a blank line right after an opening `{` or right before a closing `}`.

```ts
// ❌ Avoid: spread out inside, nothing separating the functions
export const getHabit = (id: number) => {

  const habit = habits.find((h) => h.id === id);

  return habit;
};
export const getHabitName = (id: number) => {
  return getHabit(id)?.name;
};

// ✅ Prefer: tight inside, one blank line between
export const getHabit = (id: number) => {
  const habit = habits.find((h) => h.id === id);
  return habit;
};

export const getHabitName = (id: number) => getHabit(id)?.name;
```

### Line length and wrapping

1. If a statement, call, object or JSX element fits on one line (print width 100), keep it on one line.
2. Do not break short parameter lists, objects or conditions across lines by hand.
3. Only when a line is genuinely too long, split it logically and let Prettier decide the final shape.
4. Short single-statement guards stay on one line without braces: `if (!user) throw new UnauthorizedException('User no longer exists');`

```ts
// ❌ Avoid
const user = {
  id: '1',
  name: 'Suraj',
};

// ✅ Prefer
const user = { id: '1', name: 'Suraj' };

but also 

// ❌ Avoid
const user = { id: '1', name: 'Suraj', roll : 51, class : 90, etc : "nothing" };

// ✅ Prefer

const user = {
  id: '1',
  name: 'Suraj',
  roll : 51,
  class : 90,
  etc : "nothing"
};
```

### Control flow

1. Prefer early returns and guard clauses over nested `if/else`.
2. Avoid nested ternaries and deeply nested callbacks. Extract a small named helper instead.
3. Destructure in the parameter list when it reads well: `async login({ email, password }: LoginDto)`.

```ts
// ✅ The shape to aim for
async me(userId: string) {
  const user = await this.prisma.user.findUnique({ where: { id: userId }, select: USER_SELECT });
  if (!user) throw new UnauthorizedException('User no longer exists');
  return user;
}
```

### Comments

1. No comments on obvious code. Never narrate what each line does.
2. A comment explains **why**: a business rule, a security reason, a non-obvious edge case. Keep it to one line where possible, directly above the code it explains.
   - `// Same message for unknown email and wrong password, so the API doesn't reveal who is registered`
   - `// Tabs stay mounted, so clear the form for the next habit`
3. Short `/** ... */` doc comments are fine on public service methods whose behaviour isn't obvious from the name.
4. No decorative section banners, no `TODO`s, no commented-out code.

### Style details

- Single quotes, semicolons, trailing commas.
- `const` arrow functions for helpers and small utilities; `export default function` for React components and screens.
- Constants and fixed messages at the top of the file in `UPPER_SNAKE_CASE`: `const EMAIL_TAKEN = 'Email is already registered';`
- Small pure helpers live as `const` arrows at module level, above the class or component that uses them.
- Use `void` for promises you intentionally don't await: `void revalidate();`
- Type-only imports use `type`: `import type { Request } from 'express';`
- No `any` unless there is no reasonable alternative.

### Mobile components (`apps/mobile`)

1. A `XxxProps` interface directly above the component, props destructured in the signature.
2. Handlers are named `handleXxx` (`handleSubmit`, `handlePress`); callback props are named `onXxx`.
3. Style with NativeWind classes inline in `className`. Colors for props that don't take classes (icons, `placeholderTextColor`, navigator options) are plain hex values.
4. State only one component cares about (input values, open/closed) stays in `useState` in that component. Shared state lives in a context under `src/context/`. All HTTP calls go through `api()` in `src/lib/api.ts`.

```tsx
// ✅ Reference shape for a screen
export default function LoginScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const canSubmit = email.trim() !== '' && password !== '';
  const handleLogin = async () => {
    setError('');
    await signIn(email.trim(), password).catch(() => setError(LOGIN_FAILED));
  };

  return (
    <View className="flex-1 justify-center bg-slate-900 p-6">
      <TextInput value={email} onChangeText={setEmail} className="rounded-xl bg-slate-800 p-4 text-white" />
      {error ? <Text className="mt-4 text-sm text-red-400">{error}</Text> : null}
      <Pressable onPress={handleLogin} disabled={!canSubmit} className="mt-8 rounded-xl bg-amber-400 py-4">
        <Text className="text-center font-bold text-slate-900">Log in</Text>
      </Pressable>
    </View>
  );
}
```

### Backend services and controllers (`apps/api`)

1. **Controllers are thin:** take the body / params, call one service method, return the result.
2. **Services hold the logic:** Prisma queries, rules, and thrown Nest exceptions (`NotFoundException`, `ConflictException`, `UnauthorizedException`, etc.) with a clear, user-readable message.
3. **Dependency injection** uses short, meaningful names: `constructor(private readonly prisma: PrismaService, private readonly jwt: JwtService) {}`, not `prismaService`.
4. **Config** is read through `ConfigService` (`config.getOrThrow<string>('NAME')` for required values), never `process.env` inside a module or service. Document every new variable in `apps/api/.env.example`.
5. **Prisma:** inject `PrismaService`, never create a new client. Use `select` to return only the fields the client needs; never return password hashes.
6. **Responses** are plain objects. For actions with no data, return `{ message: '...' }`.
7. **Logging:** `private readonly logger = new Logger(XxxService.name);`. No `console.log`.
8. **Naming:** files are kebab-case with a role suffix (`auth.service.ts`, `create-habit.dto.ts`). Route paths are plural nouns (`@Controller('habits')`) with kebab-case actions (`@Post('verify-otp')`).
9. **Status codes:** `POST` actions that don't create anything (login, logout, verify) get `@HttpCode(HttpStatus.OK)`.

**Service:** constants and helpers above the class, guard clauses, one blank line between methods, none inside:

```ts
const EMAIL_TAKEN = 'Email is already registered';

const USER_SELECT = { id: true, name: true, email: true } as const;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id }, select: USER_SELECT });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.user.delete({ where: { id } });
    return { message: 'User deleted' };
  }
}
```

**Controller:** one line per handler body where possible, decorators stacked above the method:

```ts
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get(':id')
  @UseGuards(AuthGuard)
  findOne(@Param('id') id: string) {
    return this.users.findOne(id);
  }
}
```

**Error handling:** let Nest exceptions propagate. Catch only to translate a known error, and rethrow everything else:

```ts
try {
  return await this.prisma.user.create({ data });
} catch (error) {
  // Two requests with the same email can race past the existence check
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002')
    throw new ConflictException(EMAIL_TAKEN);
  throw error;
}
```

**Non-critical side effects** (cache, cleanup) must not break the request: `await this.cache.del(key).catch(() => null);`

### General rules

1. Inspect the existing structure before creating files. Reuse existing components, helpers, services and types.
2. Do not create files, folders, abstractions or wrapper functions that aren't needed yet.
3. Keep each function focused on one job, but don't split simple logic across many files.
4. Never duplicate API configuration, Prisma clients or env parsing.
5. Do not change project configuration (tsconfig, eslint, prettier, babel, metro) unless the task requires it.
6. Do not break or remove existing functionality while adding features.

**Final rule:** write code the way an experienced developer writes production code: compact, clear and consistent with the files around it.
