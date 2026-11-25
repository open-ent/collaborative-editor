#!/bin/bash

MVN_OPTS="-Duser.home=/var/maven -T 4"

if [ ! -e node_modules ]
then
  mkdir node_modules
fi

case `uname -s` in
   MINGW*)
     USER_UID=1000
     GROUP_UID=1000
     ;;
   *)
   if [ -z ${USER_UID:+x} ]
     then
       USER_UID=`id -u`
       GROUP_GID=`id -g`
   fi
esac

# If DEBUG env var is set to "true" then set -x to enable debug mode
if [ "$DEBUG" == "true" ]; then
	set -x
	EDIFICE_CLI_DEBUG_OPTION="--debug"
else
	EDIFICE_CLI_DEBUG_OPTION=""
fi

init() {
  me=`id -u`:`id -g`
  echo "DEFAULT_DOCKER_USER=$me" > .env

  # If CLI_VERSION is empty set to latest
  if [ -z "$CLI_VERSION" ]; then
    CLI_VERSION="latest"
  fi
  # Create a build.compose.yaml file from following template
  cat <<EOF > build.compose.yaml
services:
  edifice-cli:
    image: opendigitaleducation/edifice-cli:$CLI_VERSION
    user: "$DEFAULT_DOCKER_USER"
EOF
  # Copy /root/edifice from edifice-cli container to host machine
  docker compose -f build.compose.yaml create edifice-cli
  docker compose -f build.compose.yaml cp edifice-cli:/root/edifice ./edifice
  docker compose -f build.compose.yaml rm -fsv edifice-cli
  rm -f build.compose.yaml
  chmod +x edifice
  ./edifice version $EDIFICE_CLI_DEBUG_OPTION
}

clean () {
  docker compose run --rm maven mvn $MVN_OPTS clean
}

install () {
  docker compose run --rm maven mvn $MVN_OPTS install -DskipTests
}

test () {
  docker compose run --rm maven mvn $MVN_OPTS test
}

buildNode () {
  #jenkins
  echo "[buildNode] Get branch name from jenkins env..."

  if [ ! -z "$FRONT_BRANCH" ]; then
    echo "[buildNode] Get tag name from jenkins param... $FRONT_BRANCH"
    BRANCH_NAME="$FRONT_BRANCH"
  else
      BRANCH_NAME=`echo $GIT_BRANCH | sed -e "s|origin/||g"`
      if [ "$BRANCH_NAME" = "" ]; then
        echo "[buildNode] Get branch name from git..."
        BRANCH_NAME=`git branch | sed -n -e "s/^\* \(.*\)/\1/p"`
      fi
      if [ "$BRANCH_NAME" = "" ]; then
        echo "[buildNode] Branch name should not be empty!"
        exit -1
      fi
  fi

  if [ "$BRANCH_NAME" = 'master' ]; then
      echo "[buildNode] Use entcore version from package.json ($BRANCH_NAME)"
      case `uname -s` in
        MINGW*)
          docker compose run --rm -u "$USER_UID:$GROUP_GID" node sh -c "npm install --no-bin-links && npm update entcore && node_modules/gulp/bin/gulp.js build"
          ;;
        *)
          docker compose run --rm -u "$USER_UID:$GROUP_GID" node sh -c "npm install && npm update entcore && node_modules/gulp/bin/gulp.js build"
      esac
  else
      echo "[buildNode] Use entcore tag $BRANCH_NAME"
      case `uname -s` in
        MINGW*)
          docker compose run --rm -u "$USER_UID:$GROUP_GID" node sh -c "npm install --no-bin-links && npm rm --no-save entcore && npm install --no-save entcore@$BRANCH_NAME && node_modules/gulp/bin/gulp.js build"
          ;;
        *)
          docker compose run --rm -u "$USER_UID:$GROUP_GID" node sh -c "npm install && npm rm --no-save entcore && npm install --no-save entcore@$BRANCH_NAME && node_modules/gulp/bin/gulp.js build"
      esac
  fi
}

buildReactFrontend () {
  # IHM React (sous-projet frontend/), construite sur l'hôte comme en CI : le conteneur node
  # n'a pas NODE_AUTH_TOKEN pour les paquets @open-ent. Ses fichiers portent une empreinte de
  # contenu et la vue est GÉNÉRÉE par Vite : elle se copie APRÈS l'étape view-src -> view (gulp).
  if [ ! -d ./frontend ] ; then return 0 ; fi
  echo "Building React frontend (frontend/)..."
  ( cd frontend \
    && node scripts/refresh-open-ent-lock.mjs \
    && pnpm install --no-frozen-lockfile \
    && pnpm build ) || exit 1
  mkdir -p ./src/main/resources/public ./src/main/resources/view
  # Sans purge, chaque build s'ajoute aux précédents dans le jar.
  find ./src/main/resources/public -maxdepth 1 -type f -delete
  cp -r ./frontend/dist/public/. ./src/main/resources/public/
  cp ./frontend/dist/index.html ./src/main/resources/view/collaborativeeditor-react.html
}

publish() {
  version=`docker compose run --rm maven mvn $MVN_OPTS help:evaluate -Dexpression=project.version -q -DforceStdout`
  level=`echo $version | cut -d'-' -f3`
  case "$level" in
    *SNAPSHOT) export nexusRepository='snapshots' ;;
    *)         export nexusRepository='releases' ;;
  esac

  docker compose run --rm  maven mvn $MVN_OPTS -DrepositoryId=ode-$nexusRepository -DskipTests --settings /var/maven/.m2/settings.xml deploy
}

if [ ! -e .env ]; then
  init
fi

for param in "$@"
do
  case $param in
    init)
      init
      ;;
    clean)
      clean
      ;;
    buildNode)
      buildNode && buildReactFrontend
      ;;
    buildReactFrontend)
      buildReactFrontend
      ;;
    install)
      buildNode && buildReactFrontend && install
      ;;
    test)
      test
      ;;
    publish)
      publish
      ;;
    *)
      echo "Invalid argument : $param"
  esac
  if [ ! $? -eq 0 ]; then
    exit 1
  fi
done

