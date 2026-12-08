# Modelo entidad-relación

El diagrama corresponde al [esquema de Prisma](../prisma/schema.prisma). Las entidades conservan los nombres utilizados en el código.

```mermaid
erDiagram
    Role ||--o{ User : asigna
    Role ||--o{ RolePermission : incluye
    Permission ||--o{ RolePermission : concede
    User ||--o{ Session : inicia
    User ||--o{ Property : registra
    Category ||--o{ Property : clasifica

    User {
        uuid id PK
        string name
        string lastName
        string email UK
        string passwordHash
        UserStatus status
        int roleId FK
        datetime createdAt
        datetime updatedAt
    }
    Role {
        int id PK
        string code UK
        string name
    }
    Permission {
        int id PK
        string code UK
        string name
    }
    RolePermission {
        int roleId PK, FK
        int permissionId PK, FK
    }
    Session {
        uuid id PK
        uuid userId FK
        string refreshTokenHash UK
        datetime createdAt
        datetime expiresAt
        datetime revokedAt
    }
    Category {
        int id PK
        string code UK
        string name
        boolean active
    }
    Property {
        uuid id PK
        string title
        string description
        string city
        string zone
        PropertyStatus status
        string imageUrl
        string imagePublicId
        decimal priceUsd
        decimal priceBob
        decimal exchangeRate
        date exchangeRateDate
        uuid agentId FK
        int categoryId FK
        string reviewNotes
        datetime publishedAt
        datetime createdAt
        datetime updatedAt
        datetime deletedAt
    }
```

- Un usuario tiene un rol. Los roles y los permisos se relacionan mediante `RolePermission`, cuya clave compuesta evita asignaciones repetidas.
- Cada propiedad pertenece a un agente y a una categoría. Los estados posibles son `DRAFT`, `IN_REVIEW`, `RETURNED` y `APPROVED`.
- `publishedAt` se registra al aprobar y `deletedAt` conserva la fecha del borrado lógico. `imagePublicId` identifica una imagen subida a Cloudinary.
- La sesión almacena el hash del token de renovación, su vencimiento y la fecha de revocación cuando corresponde.
