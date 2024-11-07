# BoutThemes

## Overview
BoutThemes is a library designed to help you manage themes in your application. This documentation will explain how to install and use BoutThemes in your project.

## Installation
To install BoutThemes, you need to add the `suppressHydrationWarning` attribute to your HTML tag and include the `ThemeProvider` in your component tree.

### Adding suppressHydrationWarning
Add the `suppressHydrationWarning` attribute directly to your HTML tag to prevent hydration warnings.

### Example
```html
<!DOCTYPE html>
<html suppressHydrationWarning>
<head>
    <!-- Your head content here -->
</head>
<body>
    <div id="root"></div>
</body>
</html>
```

## Using the Provider
To ensure that your themes are properly managed, you need to place the `ThemeProvider` in your component tree. You can place it at any level, but it is typically placed near the root of your application.

### Example
```jsx
import { ThemeProvider } from 'boutthemes';

function App() {
    return (
        <ThemeProvider>
            <YourComponent />
        </ThemeProvider>
    );
}
```

## Conclusion
By adding the `suppressHydrationWarning` attribute to your HTML tag and placing the `ThemeProvider` in your component tree, you can effectively manage themes in your application.

For more information, please refer to the [official documentation](#).