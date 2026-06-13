{
  description = "AnimeArchive — Dev-Umgebung (Angular + Kotlin/Spring Boot + PostgreSQL)";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs = { self, nixpkgs, flake-utils }:
    flake-utils.lib.eachDefaultSystem (system:
      let
        pkgs = import nixpkgs { inherit system; };
      in
      {
        devShells.default = pkgs.mkShell {
          packages = with pkgs; [
            # Backend
            jdk21
            kotlin
            gradle

            # Frontend
            nodejs_22
            angular-cli

            # Datenbank & Werkzeuge
            postgresql # psql-Client
            jq
            curl
          ];

          JAVA_HOME = "${pkgs.jdk21}";

          shellHook = ''
            echo "AnimeArchive Dev-Shell"
            echo "  Backend:  cd backend  && gradle bootRun   (braucht laufende DB, z.B. docker compose up db)"
            echo "  Frontend: cd frontend && npm install && npm start   (Proxy -> localhost:8080)"
            echo "  Stack:    docker compose up --build"
          '';
        };
      });
}
