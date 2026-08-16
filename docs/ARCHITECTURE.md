# Web Architecture

## Boundaries

The web client separates route composition, reusable UI, application services, GraphQL operations, and shared infrastructure.

```text
Pages -> Components -> Services -> Apollo Client -> GraphQL API
             |             |
             v             v
        Context hooks   Typed models
```

## Responsibilities

- Pages compose route-level workflows and own navigation concerns.
- Components render focused interactions and delegate remote operations.
- Services provide reusable booking and hotel operations over Apollo Client.
- Context providers own small cross-cutting UI state such as the current user and toast messages.
- Custom hooks expose typed context access without mixing non-component exports into provider modules.
- Utilities normalize unknown errors and other infrastructure details before they reach UI code.

## Type safety

GraphQL query consumers define result shapes instead of allowing implicit `any` values into filters and route logic. Caught values remain `unknown` until mapped through the shared error utility.

Generated GraphQL types are the next evolution step. They should replace handwritten operation result interfaces once schema-based code generation is introduced.

## Testing strategy

1. service tests for GraphQL operation orchestration;
2. context tests for persistence and state transitions;
3. component tests for rendering and user interactions;
4. route integration tests with mocked GraphQL operations;
5. Playwright end-to-end coverage for booking and cancellation.

## Performance

Routes are lazy loaded. Apollo Client owns normalized server-state caching, while local contexts remain intentionally small. Services are instantiated once per module rather than during every component render.
