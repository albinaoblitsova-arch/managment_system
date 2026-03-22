<!DOCTYPE html>
<html lang="en">
@php use MLL\GraphiQL\GraphiQLAsset; @endphp
<head>
    <meta charset=utf-8/>
    <meta name="viewport"
          content="user-scalable=no, initial-scale=1.0, minimum-scale=1.0, maximum-scale=1.0, minimal-ui">
    <title>GraphiQL</title>
    <style>
        body {
            height: 100%;
            margin: 0;
            width: 100%;
            overflow: hidden;
        }

        #graphiql {
            height: 100vh;
        }

        /* Make the explorer feel more integrated */
        .docExplorerWrap {
            overflow: auto !important;
            width: 100% !important;
            height: auto !important;
        }

        .doc-explorer-title-bar {
            font-weight: var(--font-weight-medium);
            font-size: var(--font-size-h2);
            overflow-x: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .doc-explorer-rhs {
            display: none;
        }

        .doc-explorer-contents {
            margin: var(--px-16) 0 0;
        }

        .graphiql-explorer-actions select {
            margin-left: var(--px-12);
        }
    </style>
    <script src="/{{ GraphiQLAsset::REACT_JS_LOCAL_PATH }}"></script>
    <script src="/{{ GraphiQLAsset::REACT_DOM_JS_LOCAL_PATH }}"></script>
    <script>
        // Polyfill for useSyncExternalStore if not available
        if (typeof React.useSyncExternalStore === 'undefined') {
            React.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
                const [state, setState] = React.useState(getSnapshot);
                
                React.useEffect(() => {
                    return subscribe(() => {
                        setState(getSnapshot());
                    });
                }, [subscribe, getSnapshot]);
                
                return state;
            };
        }
    </script>
    <link rel="stylesheet" href="/{{ GraphiQLAsset::GRAPHIQL_CSS_LOCAL_PATH }}"/>
    <link rel="shortcut icon" href="/{{ GraphiQLAsset::FAVICON_LOCAL_PATH }}"/>
</head>

<body>

<div id="graphiql">Loading...</div>
<script src="/{{ GraphiQLAsset::GRAPHIQL_JS_LOCAL_PATH }}"></script>
<script src="/{{ GraphiQLAsset::PLUGIN_EXPLORER_JS_LOCAL_PATH }}"></script>
<script>
    const fetcher = GraphiQL.createFetcher({
        url: '{{ $url }}',
        subscriptionUrl: '{{ $subscriptionUrl }}',
    });

    function GraphiQLWithExplorer() {
        const [query, setQuery] = React.useState('');

        return React.createElement(GraphiQL, {
            fetcher,
            query,
            onEditQuery: setQuery,
            defaultEditorToolsVisibility: true,
            plugins: [
                GraphiQLPluginExplorer.useExplorerPlugin({
                    query,
                    onEdit: setQuery,
                }),
            ],
            defaultHeaders: JSON.stringify({
                '{{ config('graphiql.auth_token.name') }}': '{{ config('graphiql.auth_token.value') }}',
            }),
            // See https://github.com/graphql/graphiql/tree/main/packages/graphiql#props for available settings
        });
    }

    // Use React 18 compatible rendering
    if (typeof ReactDOM.createRoot !== 'undefined') {
        // React 18+
        const root = ReactDOM.createRoot(document.getElementById('graphiql'));
        root.render(React.createElement(GraphiQLWithExplorer));
    } else {
        // React 17 and below
        ReactDOM.render(
            React.createElement(GraphiQLWithExplorer),
            document.getElementById('graphiql'),
        );
    }
</script>

</body>
</html>
