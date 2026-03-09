import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import { Outlet } from '@tanstack/react-router'
import '../globals.css'

export const Route = createRootRoute({
    head: () => ({
        meta: [
            { charSet: 'utf-8' },
            { name: 'viewport', content: 'width=device-width, initial-scale=1' },
            { title: 'Generative UI Demo' },
        ],
    }),
    shellComponent: RootDocument,
    component: () => (
        <div className="min-h-screen bg-brand-50 flex flex-col">
            <main className="flex-grow flex p-6">
                <Outlet />
            </main>
        </div>
    ),
})

function RootDocument({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" suppressHydrationWarning>
            <head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
                <HeadContent />
            </head>
            <body className="font-sans antialiased text-brand-950">
                {children}
                <Scripts />
            </body>
        </html>
    )
}
