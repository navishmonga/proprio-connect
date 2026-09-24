# Global Types Guide

## Overview

All types and interfaces are available globally through the `App` namespace. This means you can use them anywhere in your codebase without needing to import them.

## How It Works

Types are declared in `src/types/global.d.ts` within the `App` namespace. TypeScript automatically makes these available throughout your project.

## Usage

### Option 1: Global Types (No Import)

```typescript
// ✅ Use App namespace - no import needed
function getUser(): App.User {
  return {
    id: "1",
    email: "user@example.com",
    name: "John Doe",
    role: "landlord",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

// ✅ In components
interface Props {
  user: App.User;
  property: App.Property;
}

function UserCard({ user, property }: Props) {
  return <div>{user.name}</div>;
}

// ✅ In API calls
const createProperty = async (data: App.PropertyCreateRequest) => {
  // ...
};
```

### Option 2: Explicit Import (If Preferred)

```typescript
// ✅ Import from central types index
import type { User, Property, MaintenanceRequest } from "@/types";

function getUser(): User {
  // ...
}
```

## Available Types

### User & Authentication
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

### Common Types
- `App.ApiError`
- `App.PaginatedResponse<T>`

### Type Aliases
- `App.UserRole` → `"landlord" | "tenant"`
- `App.PropertyType` → `"apartment" | "house" | "condo" | "townhouse"`
- `App.PropertyStatus` → `"available" | "occupied" | "maintenance"`
- `App.MaintenanceCategory` → `"plumbing" | "electrical" | "hvac" | "appliance" | "other"`
- `App.Priority` → `"low" | "medium" | "high" | "urgent"`
- `App.MaintenanceStatus` → `"submitted" | "scheduled" | "in-progress" | "resolved" | "cancelled"`
- `App.PaymentStatus` → `"pending" | "paid" | "overdue" | "cancelled"`
- `App.PaymentMethod` → `"bank_transfer" | "credit_card" | "check" | "cash"`
- `App.Theme` → `"light" | "dark" | "system"`

## Examples

### Component Props

```typescript
// ✅ Using global types
interface UserProfileProps {
  user: App.User;
  onUpdate: (user: Partial<App.User>) => void;
}

export function UserProfile({ user, onUpdate }: UserProfileProps) {
  return (
    <div>
      <h1>{user.name}</h1>
      <p>{user.email}</p>
    </div>
  );
}
```

### API Functions

```typescript
// ✅ Using global types
export async function createProperty(
  data: App.PropertyCreateRequest
): Promise<App.Property> {
  const response = await fetch("/api/properties", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return response.json();
}
```

### Redux Slices

```typescript
// ✅ Using global types
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type User = App.User; // Alias for clarity

interface AuthState {
  user: User | null;
  token: string | null;
}

const authSlice = createSlice({
  name: "auth",
  initialState: { user: null, token: null } as AuthState,
  reducers: {
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
    },
  },
});
```

### Form Validation

```typescript
// ✅ Using global types with Zod
import { z } from "zod";

const propertySchema = z.object({
  name: z.string().min(1),
  address: z.string().min(1),
  // ... other fields
}) satisfies z.ZodType<App.PropertyCreateRequest>;

// TypeScript knows this matches App.PropertyCreateRequest
```

## Benefits

1. **No Import Overhead**: Use types anywhere without imports
2. **Consistency**: Single source of truth for all types
3. **IDE Support**: Full autocomplete and type checking
4. **Flexibility**: Can still import explicitly if preferred
5. **Namespace Organization**: All types under `App` namespace

## Best Practices

1. **Use global types for simple annotations**: `const user: App.User = ...`
2. **Use imports for complex type operations**: When extending or composing types
3. **Be consistent**: Choose one approach per file/project
4. **Document complex types**: Add JSDoc comments for clarity

## Adding New Types

To add new global types:

1. Add the type to `src/types/global.d.ts` in the `App` namespace
2. Optionally export from `src/types/api.ts` for explicit imports
3. Update `src/types/index.ts` if needed

Example:

```typescript
// In src/types/global.d.ts
declare global {
  namespace App {
    interface NewType {
      id: string;
      name: string;
    }
  }
}
```

Now `App.NewType` is available everywhere!

