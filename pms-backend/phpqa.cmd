@echo off
set cwd=%~dp0
if %cwd:~-1%==\ set cwd=%cwd:~0,-1%
rem WSL2 Docker backend is painfully slow (see https://github.com/microsoft/WSL/issues/4197),
rem so I use "old" but fast Hyper-V backend. There is one problem, though. For some reason when using this backend
rem all files inside container have 0755 permissions and, as a result, fail PHP CodeSniffer ExecutableFileSniff check.
rem This environment variable "fixes" this problem.
docker run -e "ENABLE_DOCKER_HYPER_V_BACKEND_FILE_PERMISSIONS_ISSUE_WORKAROUND=1" --rm --network=none --volume="%cwd%":/app --workdir=/app --interactive jakzal/phpqa:1.64-alpine %*
