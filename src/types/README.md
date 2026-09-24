# Types Documentation

## Global Types (No Import Required)

All types are available globally through the `App` namespace. You can use them anywhere without importing:

```typescript
// ✅ No import needed
const user: App.User = {
  id: "1",
  email: "user@example.com",
  // ...
};

const property: App.Property = { /* ... */ };
const maintenance: App.MaintenanceRequest = { /* ... */ };
```

## Imported Types (Explicit Import)

You can also import types explicitly for better IDE support and explicit dependencies:

```typescript
// ✅ Explicit import
import type { User, Property, MaintenanceRequest } from "@/types";

// Or from the central index
import type { User } from "@/types/api";
```

## Available Global Types

### User & Auth
- `App.User`
- `App.LoginRequest`
- `App.LoginResponse`
- `App.RegisterRequest`
- `App.RegisterResponse`

### Properties
- `App.Property`
- `App.PropertyCreateRequest`
- `App.PropertyUpdateRequest`

### Maintenance
- `App.MaintenanceRequest`
- `App.MaintenanceCreateRequest`
- `App.MaintenanceUpdateRequest`

### Payments
- `App.Payment`
- `App.PaymentCreateRequest`
- `App.PaymentUpdateRequest`

### Messages
- `App.Message`
- `App.MessageCreateRequest`

### Common
- `App.ApiError`
- `App.PaginatedResponse<T>`

## Type Aliases

Also available globally:
- `App.UserRole`
- `App.PropertyType`
- `App.PropertyStatus`
- `App.MaintenanceCategory`
- `App.Priority`
- `App.MaintenanceStatus`
- `App.PaymentStatus`
- `App.PaymentMethod`
- `App.Theme`

## Best Practices

1. **Use global types for simple cases**: When you just need a type annotation
   ```typescript
   function getUser(): App.User { /* ... */ }
   ```

2. **Use imports for complex cases**: When you need to extend or compose types
   ```typescript
   import type { User } from "@/types";
   type UserWithRole = User & { role: "admin" };
   ```

3. **Use imports in shared files**: When types are used across multiple files, imports make dependencies explicit

4. **Use global types in components**: For simple prop types and state
   ```typescript
   interface Props {
     user: App.User;
     property: App.Property;
   }
   ```

